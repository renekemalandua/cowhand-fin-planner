import * as React from "react"
import { View, ViewProps, Text } from "react-native"
import { cn } from "../../lib/utils"

interface ProgressProps extends ViewProps {
    value?: number
}

const Progress = React.forwardRef<View, ProgressProps>(
    ({ className, value = 0, ...props }, ref) => {
        return (
            <View
                ref={ref}
                className={cn(
                    "relative h-4 w-full overflow-hidden rounded-full bg-secondary",
                    className
                )}
                {...props}
            >
                <View
                    className="h-full bg-primary"
                    style={{ width: `${Math.min(Math.max(value || 0, 0), 100)}%` }}
                />
            </View>
        )
    }
)
Progress.displayName = "Progress"

export { Progress }
