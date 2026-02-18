import * as React from "react"
import { Text, TouchableOpacity, TouchableOpacityProps, View } from "react-native"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../../lib/utils"

const buttonVariants = cva(
    "flex-row items-center justify-center rounded-md font-medium transition-colors disabled:opacity-50",
    {
        variants: {
            variant: {
                default: "bg-primary text-primary-foreground active:opacity-90",
                destructive: "bg-destructive text-destructive-foreground active:opacity-90",
                outline: "border border-input bg-background active:bg-accent active:text-accent-foreground",
                secondary: "bg-secondary text-secondary-foreground active:opacity-80",
                ghost: "active:bg-accent active:text-accent-foreground",
                link: "text-primary underline-offset-4 active:underline",
            },
            size: {
                default: "h-10 px-4 py-2",
                sm: "h-9 rounded-md px-3",
                lg: "h-11 rounded-md px-8",
                icon: "h-10 w-10",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
)

const buttonTextVariants = cva(
    "text-sm font-medium",
    {
        variants: {
            variant: {
                default: "text-primary-foreground",
                destructive: "text-destructive-foreground",
                outline: "text-foreground", // outline usually has foreground text
                secondary: "text-secondary-foreground",
                ghost: "text-foreground",
                link: "text-primary underline",
            },
            size: {
                default: "",
                sm: "",
                lg: "",
                icon: "",
            }
        },
        defaultVariants: {
            variant: "default",
        },
    }
)

export interface ButtonProps
    extends TouchableOpacityProps,
    VariantProps<typeof buttonVariants> {
    asChild?: boolean
}

const Button = React.forwardRef<React.ElementRef<typeof TouchableOpacity>, ButtonProps>(
    ({ className, variant, size, asChild = false, children, ...props }, ref) => {
        // If we have children that are text, we wrap them in a Text component with correct styling
        // If children are mixed (icon + text), we might need to be careful.
        // Ideally, consumers wrap text in Text or we inspect children.
        // For simplicity, we'll try to apply text styles to a wrapper or rely on children being Text-compatible?
        // React Native `Text` cannot inherit styles from `View` quite like web.
        // So we need to explicitly style the text.

        // Simplification: We assume if children is a string, we wrap it.
        // If it's a component, we hope it handles its own styling or inherits context (which RN doesn't do for color).

        const isText = (child: React.ReactNode) => typeof child === 'string' || typeof child === 'number';

        return (
            <TouchableOpacity
                className={cn(buttonVariants({ variant, size, className }))}
                ref={ref}
                {...props}
            >
                {React.Children.map(children, (child) => {
                    if (isText(child)) {
                        return (
                            <Text className={cn(buttonTextVariants({ variant }))}>
                                {child}
                            </Text>
                        )
                    }
                    // If child is likely an Icon or other element, we render it directly.
                    // Icons normally take `color` prop. We can't easily inject it without cloning.
                    // But NativeWind + Icons usually works by class or direct props.
                    return child
                })}
            </TouchableOpacity>
        )
    }
)
Button.displayName = "Button"

export { Button, buttonVariants }
