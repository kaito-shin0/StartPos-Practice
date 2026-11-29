import type { ReactNode } from "react";

interface Embed {
  title: string;
  description: string;
  color: number;
  fields: { name: string; value: string; inline: boolean }[];
  footer: { text: string };
}

function textWithEmphasis(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={i} className="font-semibold text-white">{part.slice(2, -2)}</strong>
      : part,
  );
}

export default function DiscordMessage({ embed, trigger }: { embed: Embed; trigger: string }) {
  return (
    <div className="px-3 py-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#5865f2] font-bold text-white" aria-hidden="true">S+</span>
        <strong className="text-sm text-white">StartPos Practice+</strong>
        <span className="rounded bg-[#5865f2] px-1.5 py-0.5 text-[10px] font-bold text-white">APP</span>
      </div>
      <div id="discord-message-preview" role="tabpanel" aria-labelledby={`trigger-${trigger}`}
        className="discord-embed rounded-md border-l-4 bg-[#2b2d31] px-4 py-4 sm:p-5"
        style={{ borderColor: `#${embed.color.toString(16).padStart(6, "0")}` }}>
        <h3 className="text-lg font-bold text-white">{embed.title}</h3>
        <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-[#c8cbd0]">{embed.description}</p>
        <div key={trigger} className="discord-message-in mt-5 space-y-5">
          {embed.fields.map((field, index) => (
            <div key={`${field.name}-${index}`} className="min-w-0">
              <h4 className="text-[15px] font-bold text-white">{field.name}</h4>
              <div className="mt-1 whitespace-pre-line break-words text-[15px] leading-7 text-[#c8cbd0]">
                {textWithEmphasis(field.value.trim())}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-5 border-t border-white/10 pt-3 text-xs leading-relaxed text-[#a9adb5]">{embed.footer.text}</p>
      </div>
    </div>
  );
}