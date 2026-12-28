import { Button as ButtonPrimitive, type ButtonProps as PrimitiveButtonProps } from "@ui-sdk/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 rounded-md text-[11.5px] font-medium transition-colors cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-ring/40 data-[disabled]:opacity-40 data-[disabled]:pointer-events-none disabled:opacity-40 disabled:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground border border-primary hover:bg-primary/90",
        outline:
          "bg-card text-foreground border border-border hover:bg-accent",
        secondary:
          "bg-secondary text-secondary-foreground border border-transparent hover:bg-secondary/80",
        ghost:
          "bg-transparent text-muted-foreground border border-transparent hover:bg-accent hover:text-foreground data-[active=true]:bg-brand-soft data-[active=true]:border-brand-border data-[active=true]:text-brand",
        destructive:
          "bg-destructive text-white border border-destructive hover:bg-destructive/90",
        link: "bg-transparent text-brand underline-offset-4 hover:underline border-0 h-auto px-0",
      },
      size: {
        default: "h-7 px-2",
        sm: "h-6 px-2 text-[11px]",
        xs: "h-5.5 px-1.5 text-[10.5px] rounded-full",
        lg: "h-8 px-3 text-xs",
        icon: "h-[26px] w-[26px] p-0",
        "icon-sm": "h-[22px] w-[22px] p-0 rounded-[5px]",
        "icon-xs": "h-5 w-5 p-0 rounded-[4px]",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "default",
    },
  },
);

export type ButtonProps = Omit<PrimitiveButtonProps, "className"> &
  VariantProps<typeof buttonVariants> & {
    className?: string;
    "data-active"?: boolean;
  };

export function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { buttonVariants };
