
import SnippetCard from "./SnippetCard";

function SnippetList({ snippets, onDelete, onEdit ,deleteError}) {
  return (
    
    <div
      id="snippetlist"
      className="grid grid-cols-1 gap-4 md:grid-cols-2"
    >
{deleteError && (
    <div className="col-span-full mb-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {deleteError}
    </div>
)}
      {snippets.map((snippet) => (
        <SnippetCard
          key={snippet._id}
          snippet={snippet}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
}

export default SnippetList;

