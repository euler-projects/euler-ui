import { Button, buttonVariants } from '@euler/ui-nova/button';
import { Button as LumaButton } from '@euler/ui-luma/button';
import { Field } from '@euler/ui-nova/field';
import { InputOTP } from '@euler/ui-luma/input-otp';
import { cn } from '@euler/ui-core/utils';

const valid = <><Button variant="outline" size="sm" /><LumaButton variant="ghost" /><Field orientation="horizontal" /><InputOTP maxLength={6}>{null}</InputOTP></>;
const classes: string = cn(buttonVariants({ variant: 'destructive' }), 'business');
// @ts-expect-error Public variant union types must be preserved and not widen to `any`.
const invalid = <Button variant="not-a-variant" />;
void [valid, classes, invalid];
