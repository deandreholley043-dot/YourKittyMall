export default function SuccessMessage({ message }: { message: string }) {
  return <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">{message}</div>;
}
