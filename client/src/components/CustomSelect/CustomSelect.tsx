
import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import './CustomSelect.css'

type Option = {
  label: string
  value: string
}

type CustomSelectProps = {
  placeholder: string
  value: string
  options: Option[]
  onChange: (value: string) => void
}

export default function CustomSelect({
  placeholder,
  value,
  options,
  onChange,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false)
  const selectRef = useRef<HTMLDivElement>(null)

  const selectedOption = options.find(
    (option) => option.value === value
  )

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        selectRef.current &&
        !selectRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  const handleSelect = (optionValue: string) => {
    onChange(optionValue)
    setOpen(false)
  }

  return (
    <div
      className={`custom-select ${open ? 'is-open' : ''}`}
      ref={selectRef}
    >
      <button
        type="button"
        className="custom-select-trigger"
        onClick={() => setOpen(!open)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={!selectedOption ? 'placeholder' : ''}>
          {selectedOption?.label || placeholder}
        </span>

        <ChevronDown size={17} className="select-chevron" />
      </button>

      <div
        className="custom-select-menu"
        role="listbox"
        aria-hidden={!open}
      >
        {options.map((option) => {
          const selected = option.value === value

          return (
            <button
              type="button"
              role="option"
              aria-selected={selected}
              key={option.value}
              className={`custom-select-option ${
                selected ? 'selected' : ''
              }`}
              onClick={() => handleSelect(option.value)}
            >
              <span>{option.label}</span>

              {selected && <Check size={16} />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
