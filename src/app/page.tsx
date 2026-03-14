"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ClipboardList, Wrench, CheckCircle, Search } from "lucide-react";

const steps = [
  {
    icon: ClipboardList,
    title: "Submit Your Racket",
    description: "Fill out our quick form with your racket and string preferences.",
  },
  {
    icon: Wrench,
    title: "We String It",
    description: "Our experts string your racket to your exact specifications.",
  },
  {
    icon: CheckCircle,
    title: "Pick It Up",
    description: "Get notified when it's ready and pick up your freshly strung racket.",
  },
];

export default function Home() {
  const router = useRouter();
  const [trackingCode, setTrackingCode] = useState("");

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackingCode.trim()) {
      router.push(`/track?code=${trackingCode.trim().toUpperCase()}`);
    }
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-white to-primary/10 py-20 sm:py-32">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6 animate-fade-in">
            Professional Racket
            <span className="text-primary block sm:inline"> Stringing</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted max-w-2xl mx-auto mb-10 animate-slide-up">
            Expert stringing service for your tennis racket. Submit your order online,
            track it in real-time, and pick up when ready.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
            <Link href="/submit">
              <Button size="lg" className="w-full sm:w-auto text-base px-8">
                Submit Your Racket
              </Button>
            </Link>
            <Link href="/track">
              <Button variant="outline" size="lg" className="w-full sm:w-auto text-base px-8">
                Track an Order
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-foreground mb-12">
            How It Works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-12">
            {steps.map((step, index) => (
              <div key={step.title} className="flex flex-col items-center text-center">
                <div className="relative mb-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    <step.icon className="h-8 w-8 text-primary" />
                  </div>
                  <span className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white text-xs font-bold">
                    {index + 1}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Track */}
      <section className="py-16 bg-surface">
        <div className="mx-auto max-w-md px-4 sm:px-6 text-center">
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Already have an order?
          </h2>
          <p className="text-sm text-muted mb-6">
            Enter your tracking code to check the status of your racket.
          </p>
          <form onSubmit={handleTrack} className="flex gap-2">
            <Input
              placeholder="e.g. STR-A7K2"
              value={trackingCode}
              onChange={(e) => setTrackingCode(e.target.value.toUpperCase())}
              className="flex-1 text-center font-mono tracking-wider uppercase"
            />
            <Button type="submit" disabled={!trackingCode.trim()}>
              <Search className="h-4 w-4 mr-1" />
              Track
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
