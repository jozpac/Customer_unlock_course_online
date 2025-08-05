import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { customerFormSchema, type CustomerFormData } from "@shared/schema";
import type { CustomerFormSubmission } from "@/lib/form-types";

const daysOptions = [
  { id: "day1", value: "Day 1", label: "Day 1" },
  { id: "day2", value: "Day 2", label: "Day 2" },
  { id: "day3", value: "Day 3", label: "Day 3" },
  { id: "day4", value: "Day 4", label: "Day 4" },
  { id: "day5", value: "Day 5", label: "Day 5" },
  { id: "day6", value: "Day 6", label: "Day 6" },
];

export default function CustomerForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const { toast } = useToast();

  const form = useForm<CustomerFormData>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      name: "",
      email: "",
      daysToUnlock: [],
    },
  });

  const hideMessages = () => {
    setShowSuccess(false);
    setShowError(false);
  };

  const showSuccessMessage = () => {
    hideMessages();
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 5000);
  };

  const showErrorMessage = (message: string) => {
    hideMessages();
    setErrorMessage(message);
    setShowError(true);
    setTimeout(() => setShowError(false), 5000);
  };

  const onSubmit = async (data: CustomerFormData) => {
    if (isSubmitting) return;

    hideMessages();
    setIsSubmitting(true);

    try {
      const submissionData = {
        name: data.name.trim(),
        email: data.email.trim(),
        daysToUnlock: data.daysToUnlock,
        timestamp: new Date().toISOString(),
      };

      const response = await fetch("/api/customer-form", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submissionData),
      });

      if (response.ok) {
        showSuccessMessage();
        form.reset();
        toast({
          title: "Success!",
          description: "Your form has been submitted successfully.",
        });
      } else {
        throw new Error(`Server responded with status: ${response.status}`);
      }
    } catch (error) {
      console.error("Submission error:", error);
      const message = "Failed to submit form. Please check your connection and try again.";
      showErrorMessage(message);
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDayChange = (dayValue: string, checked: boolean) => {
    const currentDays = form.getValues("daysToUnlock");
    if (checked) {
      form.setValue("daysToUnlock", [...currentDays, dayValue]);
    } else {
      form.setValue("daysToUnlock", currentDays.filter(day => day !== dayValue));
    }
    form.trigger("daysToUnlock");
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mx-auto mb-4">
            <UserPlus className="text-primary-foreground text-xl" size={24} />
          </div>
          <h1 className="text-2xl font-semibold text-slate-800 mb-2">Course Unlock Form</h1>
          <p className="text-slate-600 text-sm">Unlock the fast-start for customers</p>
        </div>

        {/* Form Card */}
        <Card className="rounded-2xl shadow-sm border border-slate-200">
          <CardContent className="p-6">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Name Field */}
              <div>
                <Label htmlFor="name" className="text-sm font-medium text-slate-700 mb-2 block">
                  Your Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  {...form.register("name")}
                  placeholder="Your name as a setter"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary focus:border-primary transition-colors duration-200"
                />
                {form.formState.errors.name && (
                  <p className="text-red-500 text-sm mt-1">{form.formState.errors.name.message}</p>
                )}
              </div>

              {/* Email Field */}
              <div>
                <Label htmlFor="email" className="text-sm font-medium text-slate-700 mb-2 block">
                  Customer's Email Address <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  {...form.register("email")}
                  placeholder="customer@example.com"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary focus:border-primary transition-colors duration-200"
                />
                {form.formState.errors.email && (
                  <p className="text-red-500 text-sm mt-1">{form.formState.errors.email.message}</p>
                )}
              </div>

              {/* Days to Unlock Checkboxes */}
              <div>
                <Label className="text-sm font-medium text-slate-700 mb-3 block">
                  Days to Unlock <span className="text-red-500">*</span>
                </Label>
                <div className="space-y-3">
                  {daysOptions.map((day) => (
                    <div key={day.id} className="flex items-center space-x-3">
                      <Checkbox
                        id={day.id}
                        checked={form.watch("daysToUnlock").includes(day.value)}
                        onCheckedChange={(checked) => handleDayChange(day.value, checked as boolean)}
                        className="w-4 h-4"
                      />
                      <Label
                        htmlFor={day.id}
                        className="text-sm text-slate-700 cursor-pointer"
                      >
                        {day.label}
                      </Label>
                    </div>
                  ))}
                </div>
                {form.formState.errors.daysToUnlock && (
                  <p className="text-red-500 text-sm mt-2">{form.formState.errors.daysToUnlock.message}</p>
                )}
              </div>



              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-3 px-4 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Form"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Success Message */}
        {showSuccess && (
          <Card className="mt-4 border-emerald-200 bg-emerald-50">
            <CardContent className="p-4">
              <div className="flex items-start">
                <CheckCircle className="text-emerald-500 mt-0.5 mr-3 flex-shrink-0" size={16} />
                <div>
                  <h3 className="text-sm font-medium text-emerald-800">Success!</h3>
                  <p className="text-sm text-emerald-700 mt-1">Your form has been submitted successfully.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Error Message */}
        {showError && (
          <Card className="mt-4 border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-start">
                <AlertCircle className="text-red-500 mt-0.5 mr-3 flex-shrink-0" size={16} />
                <div>
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <p className="text-sm text-red-700 mt-1">{errorMessage}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
