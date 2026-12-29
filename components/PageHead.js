/** Module page masthead: the name as a sign, the explanation set low and to the right. */
export default function PageHead({ title, children }) {
  return (
    <div className="gutter grid grid-cols-1 gap-6 pb-12 pt-14 md:pb-20 md:pt-24 lg:grid-cols-12">
      <h1 className="sign text-4xl lg:col-span-12">{title}</h1>
      <p className="max-w-[46ch] text-lg text-muted lg:col-span-5 lg:col-start-8">{children}</p>
    </div>
  );
}
