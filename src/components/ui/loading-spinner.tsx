import Image from "next/image";

type LoadingSpinnerProps = {
  label: string;
};

export function LoadingSpinner({ label }: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className="relative h-20 w-20"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 animate-spin rounded-full border-[3px] border-[#E8C9BD] border-t-[#B85C38] motion-reduce:animate-none"
      />
      <span
        aria-hidden="true"
        className="absolute inset-2 flex items-center justify-center rounded-full bg-[#0B1020] shadow-inner"
      >
        <Image
          src="/logo.svg"
          alt=""
          width={39}
          height={34}
          className="animate-pulse motion-reduce:animate-none"
        />
      </span>
      <span className="sr-only">{label}</span>
    </div>
  );
}
