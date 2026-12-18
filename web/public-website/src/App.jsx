import { Footer, Header } from "@company/shared-ui";

const navigation = [{ label: "Home", href: "#home" }];

function App() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <Header brand="MasonVault" links={navigation} />
      <main id="home" className="flex flex-1 items-center bg-cream">
        <section className="mx-auto w-full max-w-7xl px-6 py-20 sm:px-8 sm:py-28 lg:px-12">
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-navy sm:text-5xl">
            MasonVault website shell
          </h1>
        </section>
      </main>
      <Footer brand="MasonVault" />
    </div>
  );
}

export default App;
