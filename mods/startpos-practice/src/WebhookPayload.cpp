#include "WebhookPayload.hpp"

#include <iomanip>
#include <sstream>

namespace sp::discord {
namespace {
    std::string clipped(std::string text, std::size_t bytes) {
        if (text.size() <= bytes) return text;
        auto end = bytes - 3;
        while (end > 0 && (static_cast<unsigned char>(text[end]) & 0xc0) == 0x80) --end;
        return text.substr(0, end) + "...";
    }

    std::string percent(float n) { return pctText(n); }

    std::string duration(double seconds) {
        if (!std::isfinite(seconds)) return "0s";
        const auto s = static_cast<std::uint64_t>(std::max(0.0, seconds));
        if (s < 60) return std::to_string(s) + "s";
        if (s < 3600) return std::to_string(s / 60) + "m " + std::to_string(s % 60) + "s";
        return std::to_string(s / 3600) + "h " + std::to_string((s / 60) % 60) + "m";
    }

    void field(matjson::Value& fields, std::string name, std::string value, bool inLine = false) {
        auto item = matjson::makeObject({
            {"name", clipped(std::move(name), 128)},
            {"value", clipped(value.empty() ? "None recorded" : std::move(value), 1000)},
            {"inline", inLine}
        });
        fields.push(std::move(item));
    }
}

matjson::Value buildPayload(ProgressReport const& report) {
    const bool manual = report.event == ReportEvent::ManualRecap;
    auto totals = sumReport(report);
    auto fields = matjson::Value::array();

    // Full-width fields and short lines stay readable on narrow phone screens.
    field(fields, "All-run totals",
        "**" + std::to_string(totals.attempts) + " attempts** | **" + std::to_string(totals.deaths) + " deaths**\n" +
        "**" + duration(totals.seconds) + "** played | " + std::to_string(totals.completed) + "/" +
        std::to_string(totals.sessions) + " sessions done");

    // Ranked by percentage span in between (reached - from):
    // e.g. from 70% to 100% (30%) beats from 80% to 100% (20%).
    std::vector<FlukeRecord> flukes;
    for (auto const& run : report.runs) {
        for (auto const& fluke : run.flukes) {
            if (!validFluke(fluke)) continue;
            flukes.push_back(fluke);
            std::sort(flukes.begin(), flukes.end(), betterFluke);
            if (flukes.size() > 3) flukes.resize(3);
        }
    }
    std::string highlights;
    for (auto const& f : flukes) {
        if (!highlights.empty()) highlights += "\n\n";
        highlights += "**Fluke " + flukeText(f.from, f.reached) + "** (" + percent(flukeSpan(f.from, f.reached)) + ")\n";
        highlights += (f.startPosIndex < 0 ? std::string("From 0%") : "SP" + std::to_string(f.startPosIndex + 1)) +
            " | Run " + std::to_string(f.run) + " | goal " +
            (f.endStartPos >= 0 ? "SP" + std::to_string(f.endStartPos + 1) + " (" + percent(f.goal) + ")" : percent(f.goal));
    }
    field(fields, "Best flukes", highlights.empty() ? "No flukes yet. Beat a goal or finish from a StartPos to record one." : highlights);

    // Compact per-run breakdown (totals stay complete even on huge profiles).
    std::string runs;
    int pages = 0, shown = 0;
    for (auto const& run : report.runs) {
        const auto block = "**Run " + std::to_string(run.number) + "** | " +
            std::to_string(run.totals.completed) + "/" + std::to_string(run.totals.sessions) + " done\n" +
            std::to_string(run.totals.attempts) + " attempts | " + std::to_string(run.totals.deaths) + " deaths | " +
            duration(run.totals.seconds) + "\n\n";
        if (runs.size() + block.size() > 850) {
            field(fields, pages == 0 ? "Runs" : "Runs (continued)", runs);
            runs.clear();
            if (++pages == 2) break;
        }
        runs += block;
        ++shown;
    }
    if (shown < static_cast<int>(report.runs.size())) {
        runs += std::to_string(report.runs.size() - shown) + " more runs included in the totals.";
    }
    if (!runs.empty()) field(fields, pages == 0 ? "Runs" : "Runs (continued)", runs);

    std::string notes;
    if (report.completedViaChecklist) notes = "Run completed with a manual check.\n";
    else if (totals.manualChecks) notes = std::to_string(totals.manualChecks) +
        (totals.manualChecks == 1 ? " manual check included.\n" : " manual checks included.\n");
    if (totals.partialAttempts) notes += "Older saves: historical attempt counts are unknown.";
    if (!notes.empty()) field(fields, "Note", notes);

    auto embed = matjson::makeObject({
        {"title", manual ? std::string("All-runs recap") : "Run " + std::to_string(report.runNumber) + " complete"},
        {"description", clipped(report.levelName, 220) + "\n" +
            (report.levelID > 0 ? "ID " + std::to_string(report.levelID) : "Local level") +
            " | All " + std::to_string(report.runs.size()) + " tracked runs"},
        {"color", manual ? 16762920 : 5436040},
        {"fields", std::move(fields)},
        {"footer", matjson::makeObject({{"text", "StartPos Practice+ by KaitoShin0 | Android64"}})}
    });
    auto embeds = matjson::Value::array();
    embeds.push(std::move(embed));
    return matjson::makeObject({
        {"embeds", std::move(embeds)},
        {"allowed_mentions", matjson::makeObject({{"parse", matjson::Value::array()}})}
    });
}
}
