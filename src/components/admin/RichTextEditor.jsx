import { lazy, Suspense } from "react";

const ReactQuill = lazy(() => import("react-quill-new"));
import "react-quill-new/dist/quill.snow.css";

const MODULES = {
  toolbar: [
    [{ header: [2, 3, false] }],
    ["bold", "italic", "underline", "link"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["blockquote"],
    ["clean"],
  ],
};

export default function RichTextEditor({ value = "", onChange, placeholder = "Write the article…" }) {
  return (
    <div className="admin-editor overflow-hidden rounded-md border border-border bg-card [&_.ql-container]:min-h-[280px] [&_.ql-editor]:font-serif [&_.ql-editor]:text-[16px] [&_.ql-editor]:leading-relaxed [&_.ql-toolbar]:border-0 [&_.ql-toolbar]:border-b [&_.ql-toolbar]:border-border [&_.ql-toolbar]:bg-secondary/50">
      <Suspense
        fallback={
          <textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
            rows={12}
            className="w-full resize-y bg-card p-4 text-sm focus:outline-none"
          />
        }
      >
        <ReactQuill theme="snow" value={value} onChange={onChange} modules={MODULES} placeholder={placeholder} />
      </Suspense>
    </div>
  );
}