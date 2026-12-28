// Comprobador: nunca dice «es seguro». Solo «no», «lee la etiqueta», «fresco al natural» o «no lo sé».
const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const P = (w,a) => w.split(" ").map(x=>[new RegExp("\\b"+x.replace(/_/g," ").replace(/=$/,"(s|es)?\\b")),a,x.replace(/_/g," ").replace(/=$/,"")]);
const MALO = [
 ...P("leche= leches lacte lactic lactos lactoalbumin lactoglobulin lactoferrin ques yogu nata= natillas mantequilla batido helado flan= cuajada kefir requeson ricotta mozzarella mozarella parmesano cheddar mascarpone burrata bechamel besamel petit danonino actimel casein caseinat calcico_lact suero= whey ghee dulce_de_leche milk butter cream= crema= mousse cheese manchego gouda emmental havarti brie roquefort feta curd","leche"),
 ...P("huev clara= yema= mayones alioli merengue albumin ovoalbumin ovomucoid ovomucin ovovitelin ovoproduct ovo= vitelin livetin lisozima e1105 e-1105 egg surimi tortilla","huevo"),
 ...P("nuez nueces almendra avellan anacardo pistach pacana macadamia cacahuete cacahuet mani= pinon pinones fruto_seco frutos_secos frutos_de_cascara fruta_de_cascara manises pesto nocilla nutella crema_de_cacao praline gianduja roscon mazapan turron polvoron ajoblanco nut= nuts almond hazelnut peanut","frutos secos"),
 ...P("bizcocho magdalen croissant cruasan donut rosquilla bollo bollos bolleria ensaimada tarta= pastel pasteles roscon gofre crep crepe crepes tiramisu brioche napolitana sobaos muffin cupcake torrija quiche lasana canelon","leche y huevo"),
 ...P("croqueta rebozad empanad empanadilla nugget varitas_de","huevo y a veces leche"),
 ...P("muesli granola","frutos secos")
];
const ETIQ = P("pan= panecillo harina= galleta cereales copos avena chocolate cacao bombon jamon pavo_en fiambre embutido chorizo salchicha salchichon mortadela lomo_embuchado hamburguesa albondiga carne_picada pure caldo sopa salsa ketchup mostaza tomate_frito patatas_fritas gusanitos chuche gominola caramelo chicle margarina pasta macarron espagueti fideo noqui gnocchi coco= castana sesamo tahini altramuz potito papilla hojaldre masa pizza churro atun_en lata bote congelad conserva lecitina e322 e-322 cuscus soja vegetal vegano humus hummus gazpacho zumo tortita bebida postre barrita colacao cola_cao colorante aroma lentejas garbanzo alubia bicarbonato levadura sin_gluten pan_rallado gelatina canela oregano maiz miel mermelada membrillo especias","");
const FRESCO = P("platan manzan pera= fresa= naranja mandarina aguacate limon mango melon sandia melocoton nectarina albaricoque ciruela cereza uva= kiwi pina= arandano frambuesa papaya caqui tomate zanahoria calabacin calabaza patata boniato cebolla puerro ajo= pimiento brocoli coliflor judias_verdes judia_verde espinaca acelga lechuga pepino berenjena remolacha champinon seta= apio pollo ternera cerdo conejo cordero pavo merluza salmon bacalao lubina dorada lenguado sardina arroz aceite sal= agua huerto fruta verdura guisante","");
function comprobar(txt){
  let s = " "+norm(txt).replace(/[.,;:()«»"\/]/g," ")+" ";
  const sinLactosa = /sin lactosa/.test(s);
  s = s.replace(/nuez moscada/g," especias ").replace(/crema de (calabac|calabaza|verdura|zanahoria|puerro)\w*/g," pure ");
  // versiones vegetales: pasan a «lee la etiqueta»
  let vegetal=false;
  s = s.replace(/\b(leche|yogur|yogures|yogurt|queso|helado|nata|natillas|batido|mantequilla|bechamel|postre)s?( natural)?( de)? (soja|avena|arroz|vegetal|vegetales|vegan[oa]s?)\b/g,()=>{vegetal=true;return " vegetal "});
  s = s.replace(/\btortillas? (de|para) (trigo|maiz|fajitas?)\b/g," masa ").replace(/\bsin (leche|huevo|frutos secos)\b/g," vegetal ");
  const hits = MALO.filter(([r])=>r.test(s));
  if(hits.length) return {v:"no",que:[...new Set(hits.map(h=>h[1]))],pal:[...new Set(hits.map(h=>(s.match(new RegExp(h[0].source+"\\w*"))||[h[2]])[0].trim()))],sinLactosa};
  if(sinLactosa) return {v:"no",que:["leche"],pal:["sin lactosa"],sinLactosa};
  if(vegetal||ETIQ.some(([r])=>r.test(s))) return {v:"lee"};
  // «Fresco» solo si todas las palabras son de alimentos frescos; con cualquier otra, a leer la etiqueta
  if(FRESCO.some(([r])=>r.test(s))){
    const relleno=/^(de|del|la|el|los|las|y|con|en|al|fresc[oa]s?|madur[oa]s?|natural|canario|kilo|kilos|kg|un|una|unos|unas|[0-9]+|roj[oa]s?|verdes?|pechuga|pechugas|muslos?|contramuslos?|filetes?|lomos?|oliva|blanco|judias?)$/;
    const ok=s.trim().split(/\s+/).every(w=>relleno.test(w)||FRESCO.some(([r])=>r.test(" "+w+" ")));
    return {v:ok?"fresco":"lee"};
  }
  return {v:"nose"};
}
if(typeof module!=="undefined") module.exports={comprobar};
