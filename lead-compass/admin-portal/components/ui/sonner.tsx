import { Toaster as Sonner } from "sonner";
import { CircleCheck, CircleX, Info, LoaderCircle, TriangleAlert } from "lucide-react";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      icons={{
        success: <CircleCheck className="size-4 text-green-500" />,
        error: <CircleX className="size-4 text-destructive" />,
        warning: <TriangleAlert className="size-4 text-yellow-500" />,
        info: <Info className="size-4 text-violet-500" />,
        loading: <LoaderCircle className="size-4 animate-spin text-emerald-500" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border",
          description: "group-[.toast]:text-muted-foreground",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
          success: "group-[.toast]:border-green-500/30",
          error: "group-[.toast]:border-destructive/40",
          warning: "group-[.toast]:border-yellow-500/40",
          info: "group-[.toast]:border-violet-500/30",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
