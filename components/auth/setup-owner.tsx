"use client"

import { useActionState } from "react"
import { Loader2 } from "lucide-react"

import { createOwner, type SetupState } from "@/app/(auth)/auth/setup/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const initialState: SetupState = {}

export function SetupOwner() {
  const [state, action, isPending] = useActionState(createOwner, initialState)

  return (
    <div className="mx-auto grid min-h-screen w-full max-w-sm content-center gap-6 p-6">
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold">Set up your company</h1>
        <p className="text-sm text-muted-foreground">
          Create the Owner account for your company. This page is only available until the first Owner exists.
        </p>
      </div>

      <form action={action} className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor="setupKey">Setup key</Label>
          <Input
            id="setupKey"
            name="setupKey"
            type="password"
            autoComplete="off"
            required
            disabled={isPending}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="companyName">Company name</Label>
          <Input id="companyName" name="companyName" required disabled={isPending} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="name">Your name</Label>
          <Input id="name" name="name" autoComplete="name" required disabled={isPending} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Work email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required disabled={isPending} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            disabled={isPending}
          />
        </div>

        {state.error && (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={isPending} aria-busy={isPending}>
          {isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {isPending ? "Creating account..." : "Create Owner account"}
        </Button>
      </form>
    </div>
  )
}
