export default function ShopLoading() {
  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <div className="border-b border-[#E2DACD] bg-[#FDFBF7]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-3 w-36 animate-pulse rounded-full bg-[#E2DACD]" />
          <div className="mt-4 h-10 w-64 animate-pulse rounded-xl bg-[#EFEAE1]" />
          <div className="mt-3 h-4 w-full max-w-lg animate-pulse rounded-full bg-[#EFEAE1]" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-16 w-full animate-pulse rounded-3xl bg-[#FDFBF7] border border-[#E2DACD]" />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-3xl border border-[#E2DACD] bg-[#FDFBF7]"
            >
              <div className="aspect-square w-full animate-pulse bg-[#EFEAE1]" />
              <div className="space-y-3 p-6">
                <div className="h-6 w-3/4 animate-pulse rounded-lg bg-[#EFEAE1]" />
                <div className="h-4 w-full animate-pulse rounded-lg bg-[#EFEAE1]" />
                <div className="h-10 w-full animate-pulse rounded-full bg-[#EFEAE1]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
