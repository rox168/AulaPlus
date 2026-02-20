
import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';

interface StudentLinkProps {
  id: string;
  name: string;
  className?: string;
  showIcon?: boolean;
}

/**
 * Global UX Rule: Whenever a student name appears, it must be clickable.
 * This component standardizes that interaction.
 */
const StudentLink: React.FC<StudentLinkProps> = ({ id, name, className = "", showIcon = false }) => {
  return (
    <Link 
      to={`/students/${id}`}
      className={`font-medium text-slate-800 hover:text-primary hover:underline transition-colors decoration-2 underline-offset-2 inline-flex items-center gap-1 ${className}`}
      onClick={(e) => e.stopPropagation()} // Prevent parent click handlers (like table rows)
    >
      {name}
      {showIcon && <ExternalLink size={12} className="opacity-50" />}
    </Link>
  );
};

export default StudentLink;
