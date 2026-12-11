import React from 'react';
import {
  ShoppingBag,
  Dumbbell,
  Building2,
  UserCheck,
  Code2,
  Layers,
  Sparkles,
  Zap,
  ShieldCheck,
  Workflow,
  Globe,
  Rocket,
  Search,
  Server,
  Palette,
  Smartphone,
} from 'lucide-react';

const ICON_MAP = {
  ShoppingBag,
  Dumbbell,
  Building2,
  UserCheck,
  Code2,
  Layers,
  Sparkles,
  Zap,
  ShieldCheck,
  Workflow,
  Globe,
  Rocket,
  Search,
  Server,
  Palette,
  Smartphone,
};

export function IconResolver({ name, className = 'w-6 h-6' }) {
  const Icon = ICON_MAP[name] || Code2;
  return <Icon className={className} />;
}

export const AVAILABLE_ICONS = Object.keys(ICON_MAP);
