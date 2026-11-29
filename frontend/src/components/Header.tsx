import Mascot from "@/assets/mascot.png";

type HeaderProps = {
  text: string;
};

export default function Header(title: HeaderProps) {
  return (
    <header className="h-16 md:h-20 flex items-center drop-shadow-lg bg-secondary-dark">
      <div className="flex items-center justify-start gap-4 px-3 md:px-5">
        <img src={Mascot} alt="logo" className="h-9 md:h-12 w-auto" />
        <h1 className="text-2xl md:text-3xl text-primary-dark font-medium font-heading">
          {title.text}
        </h1>
      </div>
    </header>
  );
}
