import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

interface PageLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

const navItems = [
  { path: "/", label: "Brand Persona", step: 1 },
  { path: "/customer", label: "Ideal Customer", step: 2 },
  { path: "/instagram", label: "Instagram", step: 3 },
  { path: "/generate", label: "Generate", step: 4 },
];

export function PageLayout({ children, title, subtitle }: PageLayoutProps) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b border-border">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-center gap-2 sm:gap-8">
            {navItems.map((item, index) => {
              const isActive = location.pathname === item.path;
              const isPast = navItems.findIndex(n => n.path === location.pathname) > index;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-full transition-all duration-300",
                    isActive && "bg-primary/10 text-primary font-medium",
                    !isActive && "text-muted-foreground hover:text-foreground hover:bg-accent"
                  )}
                >
                  <span
                    className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-300",
                      isActive && "bg-primary text-primary-foreground",
                      isPast && !isActive && "bg-primary/30 text-primary",
                      !isActive && !isPast && "bg-muted text-muted-foreground"
                    )}
                  >
                    {item.step}
                  </span>
                  <span className="hidden sm:inline text-sm">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-6 py-12">
        <div className="animate-fade-in mb-10 text-center">
          <h1 className="text-3xl sm:text-4xl font-serif font-semibold text-foreground mb-2">
            {title}
          </h1>
          {subtitle && (
            <p className="text-muted-foreground text-lg">{subtitle}</p>
          )}
        </div>
        {children}
      </main>
    </div>
  );
}
