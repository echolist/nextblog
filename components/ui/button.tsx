import { cva, type VariantProps } from 'class-variance-authority'; import { Slot } from '@radix-ui/react-slot';
const styles=cva('button',{variants:{variant:{default:'',secondary:'secondary',danger:'danger'}},defaultVariants:{variant:'default'}});
export function Button({asChild=false,className='',variant,...props}:React.ButtonHTMLAttributes<HTMLButtonElement>&VariantProps<typeof styles>&{asChild?:boolean}){const C=asChild?Slot:'button';return <C className={`${styles({variant})} ${className}`} {...props}/>}
