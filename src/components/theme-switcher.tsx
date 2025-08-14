
"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { themes } from "@/lib/themes";
import { useTheme } from "./theme-provider";
import { Paintbrush } from "lucide-react";

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <Select value={theme} onValueChange={setTheme}>
      <SelectTrigger className="w-fit" aria-label="Select theme">
        <div className="flex items-center gap-2">
            <Paintbrush className="w-4 h-4" />
            <SelectValue placeholder="Select theme" />
        </div>
      </SelectTrigger>
      <SelectContent>
        {themes.map((themeOption) => (
          <SelectItem key={themeOption.name} value={themeOption.name}>
            {themeOption.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
