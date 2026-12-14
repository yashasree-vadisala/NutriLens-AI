import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import Input from './Input'

export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false)
  return (
    <Input
      {...props}
      type={visible ? 'text' : 'password'}
      endAdornment={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-sand-500 hover:bg-sand-100"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      }
    />
  )
}
