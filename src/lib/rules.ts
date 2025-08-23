import { z } from "zod";

export const RegFormSchema = z.object({
    firstName: z
        .string()
        .min(1, "First name is required")
        .max(30, "First name must be 30 characters or less")
        .trim()
        .refine((val) => val.length > 0, "First name cannot be empty or spaces only")
        .refine((val) => !/\d/.test(val), "First name cannot contain numbers"),

    lastName: z
        .string()
        .min(1, "Last name is required")
        .max(30, "Last name must be 30 characters or less")
        .trim()
        .refine((val) => val.length > 0, "Last name cannot be empty or spaces only")
        .refine((val) => !/\d/.test(val), "Last name cannot contain numbers"),

    emailReg: z
        .string()
        .min(1, "Email is required")
        .email("Please enter a valid email address")
        .max(50, "Email must be 50 characters or less")
        .trim(),

    passwordReg: z
        .string()
        .min(1, "Password is required")
        .max(128, "Password must be 128 characters or less")
        .min(8, "Password must be at least 8 characters long"),

    confirmPassword: z
        .string()
        .min(1, "Please confirm your password"),

    dobMonth: z
        .string()
        .min(1, "Please select a birth month")
        .refine((val) => {
            const month = parseInt(val);
            return month >= 1 && month <= 12;
        }, "Please select a valid month"),

    dobDay: z
        .string()
        .min(1, "Please select a birth day")
        .refine((val) => {
            const day = parseInt(val);
            return day >= 1 && day <= 31;
        }, "Please select a valid day"),

    dobYear: z
        .string()
        .min(1, "Please select a birth year")
        .refine((val) => {
            const year = parseInt(val);
            const currentYear = new Date().getFullYear();
            const minYear = currentYear - 100;
            const maxYear = currentYear - 18;
            return year >= minYear && year <= maxYear;
        }, "You must be at least 18 years old"),

    // Optional fields
    username: z
        .string()
        .max(30, "Username must be 30 characters or less")
        .optional()
        .or(z.literal("")),

    about: z
        .string()
        .max(500, "About section must be 500 characters or less")
        .optional()
        .or(z.literal("")),
})
    .refine((data) => data.passwordReg === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    })
    .refine((data) => {
        const month = parseInt(data.dobMonth);
        const day = parseInt(data.dobDay);
        const year = parseInt(data.dobYear);

        const date = new Date(year, month - 1, day);
        const isValidDate = date.getFullYear() === year &&
            date.getMonth() === month - 1 &&
            date.getDate() === day;

        return isValidDate;
    }, {
        message: "Please enter a valid date",
        path: ["dobDay"],
    });

// Type for form data
export type RegFormData = z.infer<typeof RegFormSchema>;

const isFileDefined = typeof File !== "undefined";

export const ProfileImageSchema = isFileDefined
  ? z
      .instanceof(File)
      .refine((file) => file.size <= 5 * 1024 * 1024, {
        message: "File size must be less than 5MB",
      })
      .refine(
        (file) =>
          [
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp",
            "image/svg+xml",
          ].includes(file.type),
        {
          message: "Only JPEG, PNG, GIF, WEBP, or SVG images are allowed",
        }
      )
      .optional()
  : z.any().optional();

// Helper function to get password strength (you can use this in your component)
export const getPasswordStrength = (password: string): number => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;
    if (/[^A-Za-z0-9]/.test(password)) strength += 25;
    return strength;
};

export const StrongPasswordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .max(128, "Password must be 128 characters or less")
    .refine((password) => /[A-Z]/.test(password), "Password must contain at least one uppercase letter")
    .refine((password) => /[a-z]/.test(password), "Password must contain at least one lowercase letter")
    .refine((password) => /[0-9]/.test(password), "Password must contain at least one number")
    .refine((password) => /[^A-Za-z0-9]/.test(password), "Password must contain at least one special character");

// Enhanced schema with stronger password requirements (optional)
export const RegFormSchemaWithStrongPassword = RegFormSchema.extend({
    passwordReg: StrongPasswordSchema,
});