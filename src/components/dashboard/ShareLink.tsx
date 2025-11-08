"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, Check, Share2, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ShareLink({ boardId }: { boardId: string }) {
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (typeof window !== "undefined") {
      setLink(`${window.location.origin}/feedback/${boardId}`);
    }
  }, [boardId]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast({
      title: "Success!",
      description: "Feedback link copied to clipboard",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const openInNewTab = () => {
    window.open(link, "_blank");
  };

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-background">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="font-headline flex items-center gap-2">
              <Share2 className="h-5 w-5 text-primary" />
              Share Your Feedback Board
            </CardTitle>
            <CardDescription>
              Share this link to collect anonymous feedback from your users
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Input
              value={link}
              readOnly
              className="font-mono text-sm pr-10 bg-background"
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0 h-full"
              onClick={openInNewTab}
            >
              <ExternalLink className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
          <Button
            variant="default"
            size="icon"
            onClick={copyToClipboard}
            className="shrink-0"
          >
            {copied ? (
              <Check className="h-4 w-4" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
          <span>Board is active and collecting feedback</span>
        </div>
      </CardContent>
    </Card>
  );
}
