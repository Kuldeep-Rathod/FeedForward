import FeedbackForm from "@/components/FeedbackForm";

export default async function FeedbackPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="flex flex-col items-center">
      <div className="w-full">
        <div className="text-center mb-8">
          <h1 className="font-headline text-3xl md:text-4xl font-bold tracking-tight mb-2">
            Share Your Feedback
          </h1>
          <p className="text-muted-foreground">
            Your response is completely anonymous.
          </p>
        </div>
        <FeedbackForm boardId={id} />
      </div>
    </div>
  );
}
