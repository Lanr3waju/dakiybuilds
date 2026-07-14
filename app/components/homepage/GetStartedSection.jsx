'use client'
import RequestDemoModal from './RequestDemoModal'
import ScrollRevealComponent from './ScrollRevealComponent'
import HomePageLoginForm from './HomePageLoginForm'

function GetStartedSection() {
  return (
    <section
      id="get-started"
      className="border-y border-line bg-panel px-4 py-16 text-concrete md:flex md:items-start md:justify-between md:gap-12 md:px-12 md:py-24"
    >
      <RequestDemoModal />
      <section className="w-full text-left md:w-2/5">
        <ScrollRevealComponent>
          <p className="font-Mono text-xs uppercase tracking-[0.2em] text-chalk">
            Get started
          </p>
          <h2 className="mt-2 font-Shoulders text-3xl font-black uppercase leading-tight text-concrete md:text-4xl">
            Start your 14-day free trial
          </h2>
          <p className="mt-4 max-w-md font-Plex text-base leading-relaxed text-steel">
            Card required to start. Create an account, add your first job,
            and cancel anytime before the trial ends at no charge.
          </p>
        </ScrollRevealComponent>
        <ScrollRevealComponent>
          <button
            className="mt-6 rounded-sm border border-chalk px-6 py-3 font-Mono text-xs uppercase tracking-widest text-chalk transition-colors hover:bg-chalk hover:text-ink"
            onClick={() =>
              document.getElementById('request_demo_modal').showModal()
            }
          >
            Talk to us first
          </button>
        </ScrollRevealComponent>
      </section>
      <div className="mt-10 md:mt-0 md:w-3/5">
        <HomePageLoginForm />
      </div>
    </section>
  )
}

export default GetStartedSection
