/* eslint-disable react/no-unused-prop-types */

'use client';

import * as React from 'react';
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

type ComboBoxProps = {
  value: string;
  label: string;
};

type Props = {
  data: ComboBoxProps[];
  defaultLabel: string;
  className?: string;
  isOpen?: boolean;
  setSelectedValue?(v?: any): void;
  disabled?: boolean;
  selectedValue?: string;
};

export function Combobox({
  data, defaultLabel, className = '', isOpen = false, setSelectedValue, disabled = false, selectedValue,
}: Props) {
  const [open, setOpen] = React.useState(isOpen);
  const [value, setValue] = React.useState(selectedValue || '');

  // Update value when selectedValue prop changes
  React.useEffect(() => {
    if (selectedValue) {
      setValue(selectedValue);
    }
  }, [selectedValue]);

  const onValueSelect = (selectedValue: string) => {
    if (!disabled && setSelectedValue) {
      setSelectedValue(selectedValue);
    }
    if (!disabled) {
      setValue(selectedValue === value ? '' : selectedValue);
    }
  };

  return (
    <Popover open={open && !disabled} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn('w-[250px] justify-between', className)}
          disabled={disabled}
        >
          {value
            ? data.find((item) => item.value === value)?.label
            : defaultLabel }
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[250px] p-0">
        <Command>
          <CommandInput placeholder={defaultLabel} />
          <CommandEmpty>Nenhum Produto Encontrado.</CommandEmpty>
          <CommandGroup>
            <CommandList>
              {data.map((item) => (
                <CommandItem
                  key={item.value}
                  value={item.value}
                  onSelect={(currentValue) => {
                    onValueSelect(currentValue);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === item.value ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                  {item.label}
                </CommandItem>
              ))}
            </CommandList>
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
