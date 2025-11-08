"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  LogIn,
  UserPlus,
  BarChart3,
  Sparkles,
  Shield,
  Zap,
  Loader2,
} from "lucide-react";
import Link from "next/link";

export default function Home() {
  const router = useRouter();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center">
      {/* Hero Section */}
      <div className="space-y-6 mb-12">
        <h1 className="font-headline text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Gather Feedback, Anonymously.
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
          Create secure feedback boards in seconds. Share a link and receive
          honest, anonymous feedback powered by AI insights.
        </p>
      </div>

      {/* CTA Buttons */}
      {user ? (
        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            size="lg"
            onClick={() => router.push("/boards")}
            className="text-base"
          >
            <BarChart3 className="mr-2 h-5 w-5" />
            My Boards
          </Button>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            size="lg"
            onClick={() => router.push("/register")}
            className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-base"
          >
            <UserPlus className="mr-2 h-5 w-5" />
            Get Started Free
          </Button>
          <Button
            size="lg"
            variant="outline"
            onClick={() => router.push("/login")}
            className="text-base"
          >
            <LogIn className="mr-2 h-5 w-5" />
            Sign In
          </Button>
        </div>
      )}

      {/* Features */}
      <div className="mt-24 w-full max-w-5xl">
        <h2 className="font-headline text-3xl font-bold mb-8">
          Why Choose Our Platform?
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <div className="p-3 bg-primary/10 rounded-lg w-fit mb-2">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>AI-Powered Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base">
                Automatic sentiment analysis, categorization, and summarization
                of all feedback using advanced AI.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="p-3 bg-green-500/10 rounded-lg w-fit mb-2">
                <Shield className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle>Completely Anonymous</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base">
                No tracking, no emails required. Your users can provide honest
                feedback without any concerns.
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="p-3 bg-accent/10 rounded-lg w-fit mb-2">
                <Zap className="h-6 w-6 text-accent" />
              </div>
              <CardTitle>Instant Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base">
                Real-time dashboard with beautiful charts and analytics to
                understand your feedback at a glance.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* User Welcome */}
      {user && (
        <div className="mt-16 w-full max-w-3xl">
          <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">
                Welcome back, {user.name}! 👋
              </CardTitle>
              <CardDescription className="text-base">
                Ready to manage your feedback boards?
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center gap-4">
              <Button onClick={() => router.push("/boards")}>
                <BarChart3 className="mr-2 h-4 w-4" />
                View My Boards
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* CTA Section */}
      {!user && (
        <div className="mt-24 w-full max-w-3xl bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl p-8 md:p-12 border border-primary/20">
          <h2 className="font-headline text-3xl md:text-4xl font-bold mb-4">
            Ready to get started?
          </h2>
          <p className="text-lg text-muted-foreground mb-6">
            Create your free account and start collecting valuable feedback
            today.
          </p>
          <Button
            size="lg"
            onClick={() => router.push("/register")}
            className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold"
          >
            <UserPlus className="mr-2 h-5 w-5" />
            Create Free Account
          </Button>
        </div>
      )}
    </div>
  );
}
