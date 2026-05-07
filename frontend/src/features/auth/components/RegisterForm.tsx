/**
 * Registration form component (AUTH-1).
 *
 * Uses react-hook-form + zod for validation per tech constraints.
 */

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const registerSchema = z
  .object({
    display_name: z
      .string()
      .min(1, "Name is required")
      .max(128, "Name is too long"),
    email: z.string().email("Enter a valid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128, "Password is too long"),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords don't match",
    path: ["confirm_password"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const { register: registerUser } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: RegisterFormData) => {
    registerUser.mutate({
      email: data.email,
      password: data.password,
      display_name: data.display_name,
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 selection:bg-primary/30">
      <div className="w-full max-w-md space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        {/* Header */}
        <div className="text-center space-y-4">
          <Link to="/" className="text-2xl font-display font-black tracking-tighter">SONDER</Link>
          <h1 className="text-4xl font-display font-black tracking-tight text-foreground">
            Join the Pool.
          </h1>
          <p className="text-muted-foreground">
            Your journey to profound connection starts here.
          </p>
        </div>

        {/* Form Card */}
        <div className="glass-card rounded-[2.5rem] p-10 shadow-2xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Display Name */}
            <div className="space-y-2">
              <label
                htmlFor="register-name"
                className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1"
              >
                Public Handle
              </label>
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                placeholder="How you'll be known"
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:opacity-30"
                {...register("display_name")}
              />
              {errors.display_name && (
                <p className="text-[10px] font-bold text-destructive px-1">
                  {errors.display_name.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label
                htmlFor="register-email"
                className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1"
              >
                Identity (Email)
              </label>
              <input
                id="register-email"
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
              <label
                htmlFor="register-password"
                className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1"
              >
                Credential
              </label>
              <input
                id="register-password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:opacity-30"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-[10px] font-bold text-destructive px-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <label
                htmlFor="register-confirm-password"
                className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1"
              >
                Verify Credential
              </label>
              <input
                id="register-confirm-password"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat your credential"
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:opacity-30"
                {...register("confirm_password")}
              />
              {errors.confirm_password && (
                <p className="text-[10px] font-bold text-destructive px-1">
                  {errors.confirm_password.message}
                </p>
              )}
            </div>

            {/* Error from API */}
            {registerUser.isError && (
              <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-xs font-medium text-destructive">
                {(registerUser.error as Error)?.message ||
                  "Registration failed. Try again."}
              </div>
            )}

            {/* Submit */}
            <button
              id="register-submit"
              type="submit"
              disabled={isSubmitting || registerUser.isPending}
              className="btn-premium w-full py-5 text-sm uppercase tracking-[0.2em] font-black mt-4"
            >
              {registerUser.isPending ? "Manifesting Identity..." : "Initialize Profile"}
            </button>
          </form>

          {/* Privacy note */}
          <p className="mt-8 text-center text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-50">
            By joining, you accept our{" "}
            <Link to="/privacy" className="text-primary hover:underline">Privacy</Link>
            {" & "}
            <Link to="/terms" className="text-primary hover:underline">Terms</Link>
          </p>
        </div>

        {/* Login link */}
        <p className="text-center text-xs font-black uppercase tracking-widest text-muted-foreground">
          Existing soul?{" "}
          <Link
            to="/login"
            className="text-primary hover:underline"
          >
            Authorize
          </Link>
        </p>
      </div>
    </div>
  );
}
