import { useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { NIGERIAN_BANKS } from '@/constants/nigerianBanks';

interface BankSelectorProps {
  value: string;
  onValueChange: (value: string, code: string) => void;
  disabled?: boolean;
}

export function BankSelector({ value, onValueChange, disabled }: BankSelectorProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between bg-background"
          disabled={disabled}
        >
          {value || "Select your bank"}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0 pointer-events-auto" align="start">
        <Command>
          <CommandInput placeholder="Search bank..." className="h-9" />
          <CommandList>
            <CommandEmpty>No bank found.</CommandEmpty>
            <CommandGroup>
              {NIGERIAN_BANKS.map((bank) => (
                <CommandItem
                  key={bank.code}
                  value={bank.name}
                  onSelect={(currentValue) => {
                    const selectedBank = NIGERIAN_BANKS.find(
                      (b) => b.name.toLowerCase() === currentValue.toLowerCase()
                    );
                    if (selectedBank) {
                      onValueChange(selectedBank.name, selectedBank.code);
                      setOpen(false);
                    }
                  }}
                >
                  {bank.name}
                  <Check
                    className={cn(
                      "ml-auto h-4 w-4",
                      value === bank.name ? "opacity-100" : "opacity-0"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
