import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Input } from "../../shared/components/Input";
import { Button } from "../../shared/components/Button";
import { getErrorMessage } from "../../shared/api/errors";
import { useAuth } from "./useAuth";
import { registerSchema, type RegisterFormData } from "./schemas";
import apiClient from "../../shared/api/client";
import { STORAGE_KEYS } from "../../shared/constants/storage";
import type { PaginatedResponse } from "../../shared/api/types";

interface Workspace {
  id: number;
  name: string;
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { registerMutation, isAuthenticated } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  useEffect(() => {
    if (isAuthenticated) navigate("/app/dashboard", { replace: true });
  }, [isAuthenticated, navigate]);

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await registerMutation.mutateAsync(data);
      const workspaces = await apiClient.get<PaginatedResponse<Workspace> | Workspace[]>("/workspaces/");
      const list = Array.isArray(workspaces.data)
        ? workspaces.data
        : workspaces.data.results;
      if (list.length > 0) {
        localStorage.setItem(STORAGE_KEYS.WORKSPACE_ID, String(list[0].id));
      }
      navigate("/app/dashboard");
    } catch (err) {
      setError("root", { message: getErrorMessage(err) });
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900">Create account</h2>
      <p className="mt-1 text-sm text-slate-500">Get started with VendorHub</p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input label="First name" error={errors.first_name?.message} {...register("first_name")} />
          <Input label="Last name" error={errors.last_name?.message} {...register("last_name")} />
        </div>
        <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <Input label="Password" type="password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
        {errors.root && <p className="text-sm text-red-600">{errors.root.message}</p>}
        <Button type="submit" className="w-full" loading={registerMutation.isPending}>
          Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">
          Sign in
        </Link>
      </p>
    </div>
  );
}
