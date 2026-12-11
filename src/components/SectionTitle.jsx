export default function SectionTitle({ id, children }) {
  return (
    <h2
      id={id}
      className="font-heading text-center text-[2.5rem] font-extrabold leading-tight tracking-[-0.025em] text-[#f0f0ff] md:text-[4rem]"
    >
      {children}
    </h2>
  )
}
