/** Render teks dengan tag <b>...</b> secara aman (tanpa dangerouslySetInnerHTML). */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(<b>.*?<\/b>)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("<b>") ? (
          <strong key={i} className="font-semibold text-white">
            {part.slice(3, -4)}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  );
}
