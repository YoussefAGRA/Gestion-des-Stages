import React from 'react';

const TeacherIcon = ({ width = '40', height = '40', className = '' }) => {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={width} 
      height={height} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      className={className}
    >
      <path d="M18 8a6 6 0 0 1-6 6 6 6 0 0 1-6-6 6 6 0 0 1 12 0z" />
      <path d="M19 17.9c-.5-5.3-8-4.8-8-4.8s-7.5-.5-8 4.8m0 2.2h16v.3" />
      <path d="M12 14v4" />
      <rect x="7" y="21" width="10" height="1" />
    </svg>
  );
};

export default TeacherIcon; 