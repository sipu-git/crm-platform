interface Heading2Props {
    // children: React.ReactNode;
    className?: string;
    text: string;
}

export function Heading2({ className, text }: Heading2Props) {
    return (
        <h2 className={`text-3xl font-semibold text-slate-600 tracking-tight ${className}`}>
            {text}
        </h2>
    );
}