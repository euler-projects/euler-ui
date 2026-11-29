import { Button, buttonVariants, Field } from '@euler/ui-nova';
import { Button as LumaButton, InputOTP } from '@euler/ui-luma';
import { cn } from '@euler/ui-core';
import { Button as SubpathButton } from '@euler/ui-nova/button';

const valid = <><Button variant="outline" size="sm" /><SubpathButton variant="secondary" /><LumaButton variant="ghost" /><Field orientation="horizontal" /><InputOTP maxLength={6}>{null}</InputOTP></>;
const classes: string = cn(buttonVariants({ variant: 'destructive' }), 'business');
// @ts-expect-error Public variant union types must be preserved and not widen to `any`.
const invalid = <Button variant="not-a-variant" />;
void [valid, classes, invalid];
