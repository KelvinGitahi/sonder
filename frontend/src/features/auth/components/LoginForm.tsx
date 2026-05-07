/**
 * Login form component (AUTH-3).
 *
 * Uses react-hook-form + zod for validation per tech constraints.
 */

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormData) => {
    login.mutate(data);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 selection:bg-primary/30">
      <div className="w-full max-w-md space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        {/* Header */}
        <div className="text-center space-y-4">
          <Link to="/" className="text-2xl font-display font-black tracking-tighter">SONDER</Link>
          <h1 className="text-4xl font-display font-black tracking-tight text-foreground">
            Reconnect.
          </h1>
          <p className="text-muted-foreground">
            Continue your search for depth.
          </p>
        </div>

        {/* Form Card */}
        <div className="glass-card rounded-[2.5rem] p-10 shadow-2xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Email */}
            <div className="space-y-2">
              <label
                htmlFor="login-email"
                className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1"
              >
                Identity (Email)
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@sonder.app"
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:opacity-30"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-[10px] font-bold text-destructive px-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <label
                  htmlFor="login-password"
                  className="text-[10px] font-black uppercase tracking-widest text-muted-foreground"
                >
                  Credential
                </label>
                <Link
                  to="/forgot-password"
                  className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline"
                >
                  Reset
                </Link>
              </div>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:opacity-30"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-[10px] font-bold text-destructive px-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Error from API */}
            {login.isError && (
              <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-xs font-medium text-destructive">
                {(login.error as Error)?.message ||
                  "Identity mismatch. Verify credentials."}
              </div>
            )}

            {/* Submit */}
            <button
              id="login-submit"
              type="submit"
              disabled={isSubmitting || login.isPending}
              className="btn-premium w-full py-5 text-sm uppercase tracking-[0.2em] font-black mt-4"
            >
              {login.isPending ? "Syncing..." : "Authorize Access"}
            </button>
          </form>
        </div>

        {/* Register link */}
        <p className="text-center text-xs font-black uppercase tracking-widest text-muted-foreground">
          New soul?{" "}
          <Link
            to="/register"
            className="text-primary hover:underline"
          >
            Join the pool
          </Link>
        </p>
      </div>
    </div>
  );
}
