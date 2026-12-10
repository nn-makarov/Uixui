import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import { CheckCircle2, ShieldCheck, Clock, ThumbsUp } from "lucide-react"
import { prisma } from "@/lib/db"

export default async function Home() {
  // Получаем настройки компании из базы данных
  const company = await prisma.company.findUnique({ where: { id: "singleton" } })
  
  // Если по какой-то причине базы нет, используем заглушки
  const data = company || {
    heroTitle: "Вернём чистоту вашей мебели без выезда из дома",
    heroSubtitle: "Глубокая химчистка диванов, кресел, матрасов и ковров. Безопасные средства, сохнет за 4-6 часов.",
    phone: "+0 (000) 000-00-00",
    name: "Example Cleaning Company"
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Передаем название и телефон в шапку */}
      <Header companyName={data.name} phone={data.phone} />
      
      <main className="flex-1">
        <section className="home-hero relative isolate overflow-hidden">
          <div className="home-hero-photo" aria-hidden="true" />
          <div className="home-hero-shade" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-6 py-24 md:py-36 lg:py-44">
            <div className="max-w-xl">
              <p className="mb-5 text-xs font-semibold uppercase tracking-[.22em] text-muted-foreground">Профессиональная химчистка на дому</p>
              <h1 className="text-4xl font-semibold leading-[1.08] tracking-[-.045em] sm:text-5xl lg:text-7xl">{data.heroTitle}</h1>
              <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">{data.heroSubtitle}</p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Button asChild size="lg" className="h-14 rounded-xl px-7"><Link href="/calculator">Рассчитать стоимость →</Link></Button>
                <Button asChild size="lg" variant="outline" className="h-14 rounded-xl bg-background/70"><Link href="#services">Наши услуги</Link></Button>
              </div>
            </div>
          </div>
        </section>

        <section className="py-8 md:py-12 bg-secondary/20 border-y">
          <div className="container mx-auto px-4 md:px-6">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-center">
              <div className="flex flex-col items-center gap-3">
                <div className="p-3 bg-background rounded-2xl shadow-sm border"><ShieldCheck className="w-6 h-6 text-primary" /></div>
                <h3 className="font-semibold text-lg">Безопасно</h3>
                <p className="text-sm text-muted-foreground">Гипоаллергенные средства для детей и животных</p>
              </div>
              <div className="flex flex-col items-center gap-3">
                <div className="p-3 bg-background rounded-2xl shadow-sm border"><Clock className="w-6 h-6 text-primary" /></div>
                <h3 className="font-semibold text-lg">Быстро</h3>
                <p className="text-sm text-muted-foreground">Средняя продолжительность чистки 1.5 - 2 часа</p>
              </div>
              <div className="flex flex-col items-center gap-3">
                <div className="p-3 bg-background rounded-2xl shadow-sm border"><CheckCircle2 className="w-6 h-6 text-primary" /></div>
                <h3 className="font-semibold text-lg">Профессионально</h3>
                <p className="text-sm text-muted-foreground">Опытные мастера и проф. оборудование</p>
              </div>
              <div className="flex flex-col items-center gap-3">
                <div className="p-3 bg-background rounded-2xl shadow-sm border"><ThumbsUp className="w-6 h-6 text-primary" /></div>
                <h3 className="font-semibold text-lg">Гарантия</h3>
                <p className="text-sm text-muted-foreground">Устраняем недостатки бесплатно в день сдачи</p>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="py-14 md:py-20">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Услуги и цены</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">Точная стоимость зависит от степени загрязнения и размера мебели. Окончательная цена согласовывается после осмотра.</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { image: "sofa", category: "SOFA", title: "Диваны", price: "от 2 500 ₽", desc: "Прямые и угловые, любые ткани" },
                { image: "armchair", category: "ARMCHAIR", title: "Кресла", price: "от 1 500 ₽", desc: "Включая кресла-кровати" },
                { image: "mattress", category: "MATTRESS", title: "Матрасы", price: "от 1 800 ₽", desc: "Очистка с двух сторон" },
                { image: "chair", category: "CHAIR", title: "Стулья", price: "от 800 ₽", desc: "Сиденья и спинки" }
              ].map((item) => (
                <Link href={`/calculator?category=${item.category}`} key={item.title} className="bg-card rounded-2xl border p-4 flex flex-col hover:border-primary hover:shadow-lg transition-shadow">
                  <div role="img" aria-label={item.title} className={`home-service-photo home-service-${item.image} mb-4 aspect-[4/3] rounded-xl`} />
                  <h3 className="text-xl font-semibold mb-1">{item.title}</h3>
                  <p className="text-primary font-medium mb-2">{item.price}</p>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-20 md:py-28 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 md:px-6">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Как это работает</h2>
            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <div className="text-center relative">
                <div className="w-12 h-12 rounded-full bg-primary-foreground text-primary flex items-center justify-center text-xl font-bold mx-auto mb-6">1</div>
                <h3 className="text-xl font-semibold mb-3">Выбираете мебель</h3>
                <p className="text-primary-foreground/80">Добавляете нужные предметы в калькулятор и получаете предварительную стоимость</p>
              </div>
              <div className="text-center relative">
                <div className="w-12 h-12 rounded-full bg-primary-foreground text-primary flex items-center justify-center text-xl font-bold mx-auto mb-6">2</div>
                <h3 className="text-xl font-semibold mb-3">Оформляете заявку</h3>
                <p className="text-primary-foreground/80">Оставляете контакты и фото загрязнений. Мы связываемся и согласовываем время</p>
              </div>
              <div className="text-center relative">
                <div className="w-12 h-12 rounded-full bg-primary-foreground text-primary flex items-center justify-center text-xl font-bold mx-auto mb-6">3</div>
                <h3 className="text-xl font-semibold mb-3">Встречаете мастера</h3>
                <p className="text-primary-foreground/80">Мастер приезжает в назначенное время со всем оборудованием и наводит чистоту</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer phone={data.phone} companyName={data.name} />
    </div>
  )
}

