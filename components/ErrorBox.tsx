// A red box with an error message. Renders nothing when the message is empty.
export default function ErrorBox({ message }: { message: string }) {
  if (!message) {
    return null;
  }
  return <p className="my-3 rounded border border-red-300 bg-red-50 p-3 text-sm text-red-700">{message}</p>;
}
