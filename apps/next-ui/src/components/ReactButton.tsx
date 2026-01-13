import React from 'react';

type ButtonProps = {
  label: string;
  onClick?: () => void;
};

export function ReactButton({ label, onClick }: ButtonProps) {
  return <button onClick={onClick}>{label}</button>;
}

