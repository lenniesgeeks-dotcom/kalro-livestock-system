import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "./ui/utils";
import { Button } from "./ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { animals, type Species, type Animal } from "../lib/data";

interface AnimalSelectorProps {
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  placeholder?: string;
  speciesFilter?: Species | "All";
  onSpeciesFilterChange?: (species: Species | "All") => void;
  showSpeciesFilter?: boolean;
  filterPredicate?: (animal: Animal) => boolean;
  id?: string;
  disabled?: boolean;
}

export function AnimalSelector({
  value,
  onChange,
  label = "Select Animal",
  placeholder = "Search by tag number, name, or breed...",
  speciesFilter = "All",
  onSpeciesFilterChange,
  showSpeciesFilter = true,
  filterPredicate,
  id,
  disabled = false,
}: AnimalSelectorProps) {
  const [open, setOpen] = React.useState(false);
  const [internalSpeciesFilter, setInternalSpeciesFilter] = React.useState<Species | "All">(speciesFilter);

  // Use controlled species filter if provided, otherwise use internal state
  const currentSpeciesFilter = onSpeciesFilterChange ? speciesFilter : internalSpeciesFilter;
  const handleSpeciesFilterChange = (newFilter: Species | "All") => {
    if (onSpeciesFilterChange) {
      onSpeciesFilterChange(newFilter);
    } else {
      setInternalSpeciesFilter(newFilter);
    }
  };

  // Filter animals based on species and custom predicate
  const filteredAnimals = React.useMemo(() => {
    let filtered = animals;

    // Apply species filter
    if (currentSpeciesFilter !== "All") {
      filtered = filtered.filter((animal) => animal.species === currentSpeciesFilter);
    }

    // Apply custom predicate if provided
    if (filterPredicate) {
      filtered = filtered.filter(filterPredicate);
    }

    return filtered;
  }, [currentSpeciesFilter, filterPredicate]);

  // Find selected animal
  const selectedAnimal = animals.find((animal) => animal.id === value);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor={id}>{label}</Label>
        {showSpeciesFilter && (
          <div className="flex items-center gap-2">
            <Label htmlFor={`${id}-species-filter`} className="text-xs text-stone-600">
              Filter by:
            </Label>
            <Select
              value={currentSpeciesFilter}
              onValueChange={(val) => handleSpeciesFilterChange(val as Species | "All")}
            >
              <SelectTrigger id={`${id}-species-filter`} className="h-8 w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Species</SelectItem>
                <SelectItem value="Cattle">Cattle</SelectItem>
                <SelectItem value="Goat">Goat</SelectItem>
                <SelectItem value="Sheep">Sheep</SelectItem>
                <SelectItem value="Poultry">Poultry</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className="w-full justify-between"
          >
            {selectedAnimal ? (
              <span className="truncate">
                {selectedAnimal.tagNumber} - {selectedAnimal.name || selectedAnimal.breed}
                <span className="text-stone-500 ml-2">({selectedAnimal.species})</span>
              </span>
            ) : (
              <span className="text-stone-500">{placeholder}</span>
            )}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[400px] p-0" align="start">
          <Command>
            <CommandInput placeholder="Search animals..." />
            <CommandList>
              <CommandEmpty>No animals found.</CommandEmpty>
              <CommandGroup>
                {filteredAnimals.map((animal) => (
                  <CommandItem
                    key={animal.id}
                    value={`${animal.tagNumber} ${animal.name} ${animal.breed} ${animal.species}`}
                    onSelect={() => {
                      onChange?.(animal.id);
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === animal.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <div className="flex flex-col">
                      <span>
                        {animal.tagNumber} - {animal.name || animal.breed}
                      </span>
                      <span className="text-xs text-stone-500">
                        {animal.species} • {animal.sex} • {animal.farm} Farm
                      </span>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {currentSpeciesFilter !== "All" && (
        <p className="text-xs text-stone-500">
          Showing {filteredAnimals.length} {currentSpeciesFilter.toLowerCase()}
          {filteredAnimals.length !== 1 ? (currentSpeciesFilter === "Cattle" ? "" : "s") : ""}
        </p>
      )}
    </div>
  );
}
