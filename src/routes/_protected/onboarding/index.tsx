import { useState, useEffect } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { useForm } from "@tanstack/react-form"
import { toast } from "sonner"
import * as z from "zod"

import { Button } from "#/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card"
import { Badge } from "#/components/ui/badge"
import { Separator } from "#/components/ui/separator"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "#/components/ui/field"
import { Input } from "#/components/ui/input"
import { Textarea } from "#/components/ui/textarea"
import { LoadingState } from "#/components/common/loading-state"
import { axiosInstance } from "@/lib/api-client"
import {
  useCreateProfile,
  useUpdateProfile,
  useSubmitForReview,
  type IInstructorProfile,
} from "#/features/instructor/onboarding/api"

export const Route = createFileRoute(
  "/_protected/onboarding/",
)({
  component: InstructorOnboarding,
  staticData: {
    breadcrumb: "Onboarding",
  },
})

const statusColors: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "secondary",
  approved: "default",
  rejected: "destructive",
}

const formSchema = z.object({
  bio: z
    .string()
    .min(10, "Bio must be at least 10 characters"),
  qualifications: z.string().optional(),
  expertiseAreas: z.string().optional(),
  yearsOfExperience: z.coerce.number().min(0).optional(),
  socialLinks: z.string().optional(),
  phoneNumber: z.string().optional(),
})

function VerificationStatusBadge({
  status,
}: {
  status: string | null | undefined
}) {
  if (!status) return null
  return (
    <Badge variant={statusColors[status] ?? "outline"} className="capitalize">
      {status}
    </Badge>
  )
}

function ProfileForm({
  profile,
  onSaved,
}: {
  profile: IInstructorProfile | null | undefined
  onSaved: () => void
}) {
  const createProfile = useCreateProfile({ onSuccess: onSaved })
  const updateProfile = useUpdateProfile({ onSuccess: onSaved })
  const submitForReview = useSubmitForReview({ onSuccess: onSaved })

  const form = useForm({
    defaultValues: {
      bio: profile?.bio ?? "",
      qualifications: profile?.qualifications ?? "",
      expertiseAreas: profile?.expertiseAreas ?? "",
      yearsOfExperience: profile?.yearsOfExperience ?? undefined,
      socialLinks: profile?.socialLinks ?? "",
      phoneNumber: profile?.phoneNumber ?? "",
    },
    onSubmit: async ({ value }) => {
      const result = formSchema.safeParse(value)
      if (!result.success) {
        toast.error(result.error.issues.map((e) => e.message).join(", "))
        return
      }

      if (profile) {
        await updateProfile.mutateAsync(value)
      } else {
        await createProfile.mutateAsync(value as Parameters<typeof createProfile.mutateAsync>[0])
      }
      toast.success(profile ? "Profile updated" : "Profile created")
    },
  })

  const isVerificationPending = profile?.verificationStatus === "pending"

  return (
    <form
      id="profile-form"
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.Field
          name="bio"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Professional Bio</FieldLabel>
                <Textarea
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Tell us about yourself and your teaching experience"
                  rows={4}
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />

        <form.Field
          name="qualifications"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Qualifications</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="e.g., PhD in Computer Science, Microsoft Certified Educator"
                  autoComplete="off"
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />

        <form.Field
          name="expertiseAreas"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Expertise Areas</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="e.g., Web Development, Machine Learning, Data Science"
                  autoComplete="off"
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />

        <form.Field
          name="yearsOfExperience"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Years of Experience</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="number"
                  min={0}
                  value={field.state.value ?? ""}
                  onBlur={field.handleBlur}
                  onChange={(e) =>
                    field.handleChange(e.target.value ? Number(e.target.value) : undefined)
                  }
                  placeholder="5"
                  autoComplete="off"
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />

        <form.Field
          name="phoneNumber"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Phone Number</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="+977-98XXXXXXXX"
                  autoComplete="off"
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />

        <form.Field
          name="socialLinks"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Social Links</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="LinkedIn, GitHub, personal website URLs"
                  autoComplete="off"
                  aria-invalid={isInvalid}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        />
      </FieldGroup>

      <div className="mt-6 flex gap-3">
        <Button type="submit" form="profile-form">
          {profile ? "Save Changes" : "Create Profile"}
        </Button>

        {profile && !isVerificationPending && (
          <Button
            type="button"
            variant="outline"
            disabled={submitForReview.isPending}
            onClick={async () => {
              await submitForReview.mutateAsync()
              toast.success("Profile submitted for review")
            }}
          >
            {submitForReview.isPending ? "Submitting..." : "Submit for Review"}
          </Button>
        )}
      </div>
    </form>
  )
}

function InstructorOnboarding() {
  const [saved, setSaved] = useState(false)
  const [profile, setProfile] = useState<IInstructorProfile | null | undefined>(undefined)

  useEffect(() => {
    async function fetchProfile() {
      try {
        const { data } = await axiosInstance.get<IInstructorProfile>(
          "/instructor/onboarding/profile",
        )
        setProfile(data)
      } catch {
        setProfile(null)
      }
    }
    fetchProfile()
  }, [saved])

  if (profile === undefined) {
    return <LoadingState />
  }

  const isApproved = profile?.verificationStatus === "approved"
  const isRejected = profile?.verificationStatus === "rejected"

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Instructor Onboarding</h1>
        <p className="text-muted-foreground">
          Complete your profile to start publishing courses
        </p>
      </div>

      {profile && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Verification Status
              <VerificationStatusBadge status={profile.verificationStatus} />
            </CardTitle>
            <CardDescription>
              {isApproved && "Your profile is verified. You can now publish courses."}
              {profile.verificationStatus === "pending" &&
                "Your profile is under review by the admin team."}
              {isRejected && "Your profile was rejected. Update and resubmit."}
            </CardDescription>
          </CardHeader>
          {isRejected && profile.rejectionReason && (
            <CardContent>
              <div className="rounded-md bg-destructive/10 p-4">
                <p className="text-sm font-medium text-destructive">Rejection Reason:</p>
                <p className="mt-1 text-sm text-muted-foreground">{profile.rejectionReason}</p>
              </div>
            </CardContent>
          )}
        </Card>
      )}

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>Fill in your professional details below</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm profile={profile} onSaved={() => setSaved((s) => !s)} />
        </CardContent>
      </Card>
    </div>
  )
}
