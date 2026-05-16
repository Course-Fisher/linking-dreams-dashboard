import { ImageUpload } from "#/components/common/image-upload";
import { Button } from "#/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "#/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { useForm } from "@tanstack/react-form";
import { useCreateProfile } from "../api";
import { instructorOnboardingFormSchema } from "../schema";
import { Spinner } from "#/components/ui/spinner";

const InstructorOnboardingView = () => {
  const form = useForm({
    defaultValues: {
      phoneNumber: "",
      profileImage: "",
    },
    validators: {
      onSubmit: instructorOnboardingFormSchema,
    },
    onSubmit: async ({ value }) => {
      onboardingMutation.mutate(value);
    },
  });

  const onboardingMutation = useCreateProfile({
    onSuccess: () => {
      form.reset();
    },
  });

  return (
    <Card className="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Complete your profile</CardTitle>
        <CardDescription>
          Once the profile is submitted, it will be sent for review. You will be
          notified once it is approved.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="instructor-onboarding-form"
          onSubmit={(e) => {
            e.preventDefault();
            form.handleSubmit();
          }}
        >
          <FieldGroup>
            <form.Field name="phoneNumber">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Phone Number</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      type="tel"
                      aria-invalid={isInvalid}
                      placeholder="98********"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name="profileImage">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Profile Image</FieldLabel>
                    <ImageUpload
                      value={field.state.value}
                      onChange={field.handleChange}
                      onRemove={() => field.handleChange("")}
                      folder="instructor-profiles"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            </form.Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="button" variant="outline" onClick={() => form.reset()}>
            Reset
          </Button>
          <Button
            type="submit"
            form="instructor-onboarding-form"
            disabled={onboardingMutation.isPending}
          >
            {onboardingMutation.isPending && <Spinner />}
            Submit
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
};

export default InstructorOnboardingView;
