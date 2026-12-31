export const site='https://www.emvi.app';
const entry=(title,description)=>Object.freeze({title,description});
export const routeSeo=Object.freeze({
  '/':entry('Beauty & Nail Salon Jobs | EmviApp','Explore beauty jobs and professionals across nails, hair, barbering, makeup, skincare, brows, lashes, massage and tattoo. Connect with the beauty industry on EmviApp.'),
  '/jobs':entry('Beauty Jobs & Salon Hiring | EmviApp','Explore beauty-industry job listings by location and specialty, including nails, hair, barbering, lashes and skincare.'),
  '/artists':entry('Find Beauty Artists & Professionals | EmviApp','Explore beauty professionals by specialty and location, from nail technicians and hair stylists to makeup artists and lash technicians.'),
  '/salons':entry('Explore Beauty Salons | EmviApp','Explore salon profiles and beauty businesses by location and specialty on EmviApp.'),
  '/nails':entry('Nail Technician Jobs & Nail Professionals | EmviApp','Explore nail industry opportunities and discover nail technicians, salons and beauty resources on EmviApp.'),
  '/hair':entry('Hair Stylist Jobs & Hair Professionals | EmviApp','Explore hair industry opportunities, stylists and salons for cutting, styling and coloring on EmviApp.'),
  '/barber':entry('Barber Jobs & Barber Professionals | EmviApp','Explore barbering opportunities and discover barbers and barber shops on EmviApp.'),
  '/massage':entry('Massage Industry Jobs & Professionals | EmviApp','Explore massage industry opportunities and professional profiles by specialty and location on EmviApp.'),
  '/skincare':entry('Skincare & Esthetician Jobs | EmviApp','Explore esthetics and skincare opportunities and discover beauty professionals and salons on EmviApp.'),
  '/makeup':entry('Makeup Artist Jobs & Beauty Professionals | EmviApp','Explore makeup industry opportunities and discover makeup artists and professional beauty resources on EmviApp.'),
  '/brows-lashes':entry('Brow & Lash Technician Jobs | EmviApp','Explore brow and lash industry opportunities and discover beauty professionals by specialty on EmviApp.'),
  '/tattoo':entry('Tattoo Artist Jobs & Professionals | EmviApp','Explore tattoo industry opportunities and discover tattoo professionals and studios on EmviApp.')
});
export const normalizePath=path=>path==='/'?path:path.replace(/\/+$/,'');
export const metadataForPath=path=>routeSeo[normalizePath(path)]||null;
export const routeFile=path=>'/seo-pages/'+(path==='/'?'home':path.slice(1))+'.html';
