import React from "react";
import * as Lucide from "lucide-react";

interface DynamicIconProps extends Omit<React.ComponentPropsWithoutRef<"svg">, "ref"> {
  name: string;
  className?: string;
  size?: number;
}

export const DynamicIcon: React.FC<DynamicIconProps> = ({ name, className, size = 20, ...props }) => {
  // Map strings to Lucide components safely
  const IconComponent = (Lucide as any)[name];
  
  if (!IconComponent) {
    // Fallback to a generic Food/Utensils or Help icon if not found
    const Fallback = Lucide.Utensils;
    return <Fallback className={className} size={size} {...props} />;
  }

  return <IconComponent className={className} size={size} {...props} />;
};

export default DynamicIcon;
