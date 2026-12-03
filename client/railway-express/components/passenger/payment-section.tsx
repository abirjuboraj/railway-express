import { CreditCard, Landmark, Lock, Smartphone } from "lucide-react"

const methods = [
  {
    icon: Smartphone,
    title: "Mobile banking",
    detail: "Through the SSLCOMMERZ sandbox checkout",
  },
  {
    icon: CreditCard,
    title: "Cards",
    detail: "Test cards only — no card details are stored here",
  },
  {
    icon: Landmark,
    title: "Net banking",
    detail: "On the same secure SSLCOMMERZ page",
  },
]

export function PaymentSection() {
  return (
    <section id="payments" className="border-t border-border bg-background py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-20">
          <div>
            <h2 className="max-w-md text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Pay the way you already pay.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-6 text-muted-foreground">
              Every payment runs through SSLCOMMERZ sandbox and is verified by our server before a ticket is confirmed.
              No card details, no PIN, and no real money ever reach this demo.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 text-xs text-muted-foreground">
              <Lock className="size-3.5 text-primary" />
              Secured by SSLCOMMERZ · Sandbox only
            </p>
          </div>

          <div className="border border-border">
            {methods.map((method, index) => {
              const Icon = method.icon
              return (
                <div
                  key={method.title}
                  className={`flex items-start gap-4 px-5 py-5 sm:px-6 ${
                    index < methods.length - 1 ? "border-b border-border" : ""
                  }`}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-md bg-secondary text-primary">
                    <Icon className="size-4" strokeWidth={2} />
                  </span>
                  <div>
                    <p className="text-sm font-medium">{method.title}</p>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{method.detail}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
