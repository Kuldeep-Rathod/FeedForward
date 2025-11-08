"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Download, FileText, Loader2, Award } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function CertificateDownload({ boardId }: { boardId: string }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const handleGenerateCertificate = async () => {
    setIsGenerating(true);

    try {
      const response = await fetch("/api/certificates/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ boardId }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to generate certificate");
      }

      // Download PDF
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `feedback-certificate-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Certificate generated!",
        description: "Your feedback certificate has been downloaded.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Generation failed",
        description: error.message || "Failed to generate certificate",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Card className="border-accent/20 bg-gradient-to-br from-accent/5 to-background">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="p-2 bg-accent/10 rounded-lg">
            <Award className="h-5 w-5 text-accent" />
          </div>
          <div>
            <CardTitle>Generate Certificate</CardTitle>
            <CardDescription>
              Download a PDF certificate with feedback analytics
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-start gap-2 text-sm text-muted-foreground">
            <FileText className="h-4 w-4 mt-0.5 shrink-0" />
            <p>
              Get a professional certificate with AI insights, sentiment
              analysis, and QR verification code.
            </p>
          </div>
          <Button
            onClick={handleGenerateCertificate}
            disabled={isGenerating}
            className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Certificate...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Download Certificate
              </>
            )}
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            Certificate includes verification QR code
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

