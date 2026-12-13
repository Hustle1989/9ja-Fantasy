"use client";

// Design-preview auth screens. They look and validate like the real thing but only
// navigate on submit: no account is created and no code is sent.
import { ArrowLeftIcon, EyeIcon, EyeOffIcon, MailCheckIcon, PhoneIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-7 space-y-2">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">{title}</h1>
      {children && <p className="text-muted-foreground">{children}</p>}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4">
      <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z" />
      <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8l3.7-2.8z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z" />
    </svg>
  );
}

function SocialButtons({ onGo }: { onGo: () => void }) {
  return (
    <div className="space-y-4">
      <Button type="button" variant="outline" className="h-11 w-full rounded-xl text-sm font-semibold" onClick={onGo}>
        <GoogleIcon /> Continue with Google
      </Button>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}

function TextField({
  id,
  label,
  type = "text",
  placeholder,
  autoComplete,
  defaultValue,
  hint,
  aside,
}: {
  id: string;
  label: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  defaultValue?: string;
  hint?: ReactNode;
  aside?: ReactNode;
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        {aside}
      </div>
      <div className="relative">
        <Input
          id={id}
          name={id}
          type={isPassword && show ? "text" : type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          defaultValue={defaultValue}
          required
          className={cn("h-11 rounded-xl px-3.5", isPassword && "pr-11")}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
          </button>
        )}
      </div>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <Button type="submit" disabled={pending} className="h-11 w-full rounded-xl text-sm font-bold">
      {pending && <Spinner />}
      {children}
    </Button>
  );
}

/** Fakes a short network round trip, then runs `then`. */
function usePretendSubmit() {
  const [pending, setPending] = useState(false);
  return {
    pending,
    submit: (then: () => void) => (e?: FormEvent) => {
      e?.preventDefault();
      setPending(true);
      setTimeout(() => {
        setPending(false);
        then();
      }, 650);
    },
  };
}

export function SignInForm() {
  const router = useRouter();
  const { pending, submit } = usePretendSubmit();
  const go = () => {
    toast.success("Welcome back, Ada");
    router.push("/dashboard");
  };
  return (
    <>
      <Heading title="Welcome back">Sign in to check your rooms and wallet.</Heading>
      <SocialButtons onGo={submit(go)} />
      <form onSubmit={submit(go)} className="mt-4 space-y-4">
        <TextField id="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" defaultValue="ada.okafor@example.com" />
        <TextField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          defaultValue="preview-password"
          aside={
            <Link href="/auth/forgot-password" className="text-xs font-medium text-primary hover:underline">
              Forgot password?
            </Link>
          }
        />
        <SubmitButton pending={pending}>Sign in</SubmitButton>
      </form>
      <Link
        href="/auth/phone"
        className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <PhoneIcon className="size-4" /> Sign in with a phone code
      </Link>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to 9ja Fantasy?{" "}
        <Link href="/auth/sign-up" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}

export function SignUpForm() {
  const router = useRouter();
  const { pending, submit } = usePretendSubmit();
  const [agreed, setAgreed] = useState(true);
  return (
    <>
      <Heading title="Create your account">It takes two minutes. You&apos;ll link your FPL team next.</Heading>
      <SocialButtons onGo={submit(() => router.push("/onboarding/fpl"))} />
      <form onSubmit={submit(() => router.push("/auth/verify-email"))} className="mt-4 space-y-4">
        <TextField id="name" label="Full name" placeholder="Ada Okafor" autoComplete="name" />
        <TextField id="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" />
        <div className="grid grid-cols-[1fr_auto] gap-3">
          <TextField id="password" label="Password" type="password" autoComplete="new-password" hint="At least 8 characters." />
          <TextField id="dob" label="Date of birth" type="date" autoComplete="bday" />
        </div>
        <label className="flex items-start gap-3 text-sm text-muted-foreground">
          <Checkbox checked={agreed} onCheckedChange={(v) => setAgreed(Boolean(v))} className="mt-0.5" />
          <span>
            I&apos;m 18 or over and I agree to the{" "}
            <Link href="/terms" className="font-medium text-foreground underline underline-offset-2">
              terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="font-medium text-foreground underline underline-offset-2">
              privacy policy
            </Link>
            .
          </span>
        </label>
        <SubmitButton pending={pending}>Create account</SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already playing?{" "}
        <Link href="/auth/sign-in" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}

function CodeForm({ length = 6, onDone, cta }: { length?: number; onDone: () => void; cta: string }) {
  const [code, setCode] = useState("");
  const { pending, submit } = usePretendSubmit();
  return (
    <form onSubmit={submit(onDone)} className="space-y-5">
      <InputOTP maxLength={length} value={code} onChange={setCode} containerClassName="justify-center" autoFocus>
        <InputOTPGroup>
          {Array.from({ length }, (_, i) => (
            <InputOTPSlot key={i} index={i} className="size-12 text-lg font-semibold" />
          ))}
        </InputOTPGroup>
      </InputOTP>
      <Button type="submit" disabled={pending || code.length < length} className="h-11 w-full rounded-xl font-bold">
        {pending && <Spinner />}
        {cta}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Didn&apos;t get it?{" "}
        <button type="button" className="font-semibold text-primary hover:underline" onClick={() => toast("A new code is on its way")}>
          Send again
        </button>
      </p>
    </form>
  );
}

export function VerifyEmailForm() {
  const router = useRouter();
  return (
    <>
      <span className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
        <MailCheckIcon className="size-6" />
      </span>
      <Heading title="Check your email">
        We sent a 6-digit code to <span className="font-medium text-foreground">ada.okafor@example.com</span>. Type any 6
        digits to continue.
      </Heading>
      <CodeForm
        cta="Verify email"
        onDone={() => {
          toast.success("Email verified");
          router.push("/onboarding/fpl");
        }}
      />
    </>
  );
}

export function ForgotPasswordForm() {
  const { pending, submit } = usePretendSubmit();
  const [sent, setSent] = useState(false);
  if (sent) {
    return (
      <>
        <span className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
          <MailCheckIcon className="size-6" />
        </span>
        <Heading title="Reset link sent">If an account uses that email, a link to choose a new password is on its way.</Heading>
        <Link href="/auth/sign-in" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          <ArrowLeftIcon className="size-4" /> Back to sign in
        </Link>
      </>
    );
  }
  return (
    <>
      <Heading title="Forgot your password?">Enter your email and we&apos;ll send you a reset link.</Heading>
      <form onSubmit={submit(() => setSent(true))} className="space-y-4">
        <TextField id="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" />
        <SubmitButton pending={pending}>Send reset link</SubmitButton>
      </form>
      <Link href="/auth/sign-in" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
        <ArrowLeftIcon className="size-4" /> Back to sign in
      </Link>
    </>
  );
}

export function PhoneSignInForm() {
  const router = useRouter();
  const { pending, submit } = usePretendSubmit();
  const [step, setStep] = useState<"phone" | "code">("phone");
  if (step === "code") {
    return (
      <>
        <Heading title="Enter your code">
          We texted a 6-digit code to <span className="font-medium text-foreground">+234 803 555 0142</span>.
        </Heading>
        <CodeForm
          cta="Sign in"
          onDone={() => {
            toast.success("Welcome back, Ada");
            router.push("/dashboard");
          }}
        />
        <button type="button" onClick={() => setStep("phone")} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          <ArrowLeftIcon className="size-4" /> Use a different number
        </button>
      </>
    );
  }
  return (
    <>
      <Heading title="Sign in with your phone">For accounts that have already linked a phone number in their profile.</Heading>
      <form onSubmit={submit(() => setStep("code"))} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone number</Label>
          <div className="flex">
            <span className="inline-flex h-11 items-center rounded-l-xl border border-r-0 border-input bg-muted px-3 text-sm font-medium">
              🇳🇬 +234
            </span>
            <Input id="phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="803 555 0142" defaultValue="803 555 0142" required className="h-11 rounded-l-none rounded-r-xl" />
          </div>
        </div>
        <SubmitButton pending={pending}>Text me a code</SubmitButton>
      </form>
      <Link href="/auth/sign-in" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
        <ArrowLeftIcon className="size-4" /> Sign in with email instead
      </Link>
    </>
  );
}
