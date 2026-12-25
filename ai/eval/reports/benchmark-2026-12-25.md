# AI list-reading benchmark — 2026-12-25

Lists: 13 (from `data/test-lists/real-lists.json`). Expected readings confirmed by the founder on 2026-12-15.
Prices: test slice (Danube real; Carrefour, LuLu, Othaim synthetic). Replies use only engine numbers; the number check rejects anything else [D46].

| Model | Items found | Extra items | Handling exact | Handling close¹ | Brands right | Questions asked / expected | Number-check retries | Fallbacks | Avg time per list | Cost (USD) |
|---|---|---|---|---|---|---|---|---|---|---|
| claude-haiku-5-5 | 123/125 (98%) | 0 | 63% | 95% | 15/20 | 11 / 5 | 2 | 0 | 14.1s | 0.030 (0.0023 per list) |
| claude-sonnet-5-5 | 125/125 (100%) | 0 | 78% | 97% | 20/20 | 7 / 5 | 1 | 0 | 16.8s | 0.485 (0.0373 per list) |
- claude-haiku-5-5 tokens per list: reading 2382 out, 4236 in (0 from cache); reply 792 out, 2899 in (0 from cache).
- claude-sonnet-5-5 tokens per list: reading 1576 out, 4236 in (0 from cache); reply 757 out, 2743 in (0 from cache).

¹ "Close": assume / fix quietly / fairly sure count as one group (all mean "decide without asking"); ask, conditional and out of scope must match.

"Extra items" are things the model listed that the expected reading doesn't have (often a heading read as an item, or one item split in two). Check them in the detail below.

## claude-haiku-5-5

### ramadan-A

```
قائمة مقاضي رمضان
شوربة كويكر
مكرونه قودي كيس
فيمتو،تانج,سنكويك
قشطة تاج او مراعي +دريم ويب جبن كيري وجبن مثلثات
كرتون بسكوت شاي اولكر
حليب نيدو+مهلبيه
جلي +كريم كراميل +جلي بقري
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| شوربة كويكر → Quaker oats (for soup) | assume | شوربة كويكر → Quaker oats (for soup) | assume | Quaker |  | أخذته شوفان كويكر للشوربة |
| ≈ مكرونه قودي كيس → pasta, bag | fairly_sure | مكرونه قودي كيس → Goody pasta, bag | assume | Goody |  | أخذته مكرونة قودي العادية |
| فيمتو → Vimto cordial | assume | فيمتو → Vimto cordial | assume | Vimto |  | أخذته فيمتو العادي |
| تانج → Tang powdered drink | fairly_sure | تانج → Tang powdered drink (orange) | fairly_sure | Tang |  | أخذته تانج برتقال |
| سنكويك → Sun Quick cordial | fairly_sure | سنكويك → Sunquick juice concentrate (orange) | fairly_sure | Sunquick |  | أخذته سنكويك برتقال |
| قشطة تاج او مراعي → cream (qishta), can | assume | قشطة تاج او مراعي → Fresh cream | assume | Tag, Almarai |  | أخذته قشطة طازجة من تاج أو المراعي |
| دريم ويب → Dream Whip whipped-topping mix | assume | دريم ويب → Dream Whip whipped topping | assume | Dream Whip |  | أخذته دريم ويب العادي |
| جبن كيري → Kiri cream cheese portions | assume | جبن كيري → Kiri cream cheese spread | assume | Kiri | cheese.cream.jar | أخذته جبن كيري العادي |
| ≈ جبن مثلثات → cheese triangles | fairly_sure | جبن مثلثات → Triangle cheese portions | assume |  |  | أخذته جبن مثلثات عادي |
| كرتون بسكوت شاي اولكر → Ulker tea biscuits, carton | assume | كرتون بسكوت شاي اولكر → Ulker tea biscuits, carton | assume | Ulker |  | أخذته بسكويت شاي أولكر |
| حليب نيدو → powdered milk | assume | حليب نيدو → Nido milk powder | assume | Nido |  | أخذته حليب نيدو كامل الدسم |
| ≈ مهلبيه → muhallabia (milk pudding) mix | fairly_sure | مهلبيه → Mahalabiya pudding mix | assume |  |  | أخذته مهلبية بالنكهة العادية |
| ⚠️ جلي → jelly powder | fairly_sure | جلي → Jelly (flavour not specified) | ask |  |  | أي نكهة جلي؟ [فراولة · برتقال · ليمون · عنب] |
| كريم كراميل → creme caramel mix | assume | كريم كراميل → Caramel custard mix | assume |  |  | أخذته كريم كراميل عادي |
| ≈ جلي بقري → gelatin powder (beef) | fairly_sure | جلي بقري → Bekri jelly | assume | Bekri |  | أخذته جلي بقري |

**Dabr's reply**:

> رمضان كريم! قائمتك طويلة شوي، بس للأسف ما قدرت أسعّر ولا صنف وحدة منها الحين، لأن كل الأصناف اللي طلبتها ما لقيتها في المتاجر اللي أفحصها: كارفور، لولو، دانوب، والعثيم.
> 
> تقدر ترسل لي أسماء أدق أو ماركات ثانية وأحاول مرة ثانية. وإذا تبي، أقدر أسعّر الجلي لو تحددلي النكهة: فراولة، برتقال، ليمون، أو عنب؟

### ramadan-B

```
قائمة مقاضي رمضان
زيت عربي او زيت العافيه
كيس دقيق ابيض فوم او الكويتي معجون طماطم +خميره فوريه
سميد +جوز الهند +بايكنج بودر فانيلا
مكعبات ماجي +زبده
رز+سكر+تووونه
كرتون تمررر
سمبوسه العسكر
لحم مفرررم دجاج ١٠حبات
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| ≈ زيت عربي او زيت العافيه → cooking oil | assume | زيت عربي او زيت العافيه → vegetable oil (Arabi or Afia) | fairly_sure | Afia | oil.vegetable | أخذته زيت نباتي، عربي أو العافية |
| ≈ كيس دقيق ابيض فوم او الكويتي → white flour, bag | assume | كيس دقيق ابيض فوم او الكويتي → white flour bag (Fome or Al Kuwaiti) | fairly_sure |  |  | أخذته كيس دقيق أبيض، فوم أو الكويتي |
| معجون طماطم → tomato paste | assume | معجون طماطم → tomato paste | assume |  |  |  |
| خميره فوريه → instant yeast | assume | خميره فوريه → instant yeast | assume |  |  |  |
| ≈ سميد → semolina | fairly_sure | سميد → semolina | assume |  |  |  |
| جوز الهند → desiccated coconut | assume | جوز الهند → desiccated coconut | assume |  |  |  |
| بايكنج بودر → baking powder | assume | بايكنج بودر فانيلا → vanilla baking powder | assume |  |  |  |
| ❌ فانيلا → vanilla (powder/sachets) | fairly_sure | — |  |  |  |  |
| ≈ مكعبات ماجي → stock cubes | fairly_sure | مكعبات ماجي → Maggi stock cubes | assume |  |  |  |
| زبده → butter | assume | زبده → butter | assume |  |  |  |
| ≈ رز → rice | fairly_sure | رز → rice (default basmati) | assume |  | rice.basmati | أخذته رز بسمتي |
| سكر → white sugar | assume | سكر → white sugar | assume |  | sugar.white |  |
| تووونه → canned tuna | fix_quietly | تووونه → canned tuna | fix_quietly |  |  | أخذتها تونة معلبة |
| كرتون تمررر → dates, box | ask | كرتون تمررر → carton of dates | ask |  |  | أي نوع تمر تبي في الكرتون؟ [سكري · عجوة · مجدول · خلاص] |
| سمبوسه العسكر → sambousa pastry sheets | fairly_sure | سمبوسه العسكر → samosa (Al Askar) | fairly_sure |  |  | أخذتها سمبوسه من العسكر |
| ≈ لحم مفرررم → minced meat | fairly_sure | لحم مفرررم دجاج ١٠حبات → minced chicken, 10 pieces | fix_quietly |  |  | أخذته لحم دجاج مفروم |
| ❌ دجاج ١٠حبات → whole chicken | fairly_sure | — |  |  |  |  |

**Dabr's reply**:

> رمضان كريم! خليني أقولك اللي لقيته لحد الحين. أفضل مكان لحد الآن هو **Danube** داخل المحل، فيه الرز والسكر بإجمالي **SAR 37.49**، وما في تقسيم أرخص يستاهل الوقفة الثانية.
> 
> أغلب القائمة ما لقيتها في المتاجر اللي فحصتها (Carrefour, LuLu, Danube, Othaim)، زي الزيت والدقيق والمعجون والخميرة والسميد وجوز الهند والمكعبات والزبدة والتونة والسمبوسة واللحم المفروم. وأنا افترضت بعض الأشياء: الزيت نباتي، والدقيق أبيض، والرز بسمتي، والتونة معلبة، والسمبوسة من العسكر، واللحم دجاج مفروم، وكلها معلمة في القائمة تقدر تغيّرها.
> 
> وش نوع التمر اللي تبيه في الكرتون؟ سكري، عجوة، مجدول، ولا خلاص؟ إذا عطيتني اسم الحين أكمل لك الباقي.

### categories-meat

```
اللحوم والدواجن : •
لحم مفروم _ صدور دجاج_ دجاج كامل _ ناجتس
_برجر_ربيان_ كبة
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| ⚠️ لحم مفروم → minced meat | fairly_sure | لحم مفروم → minced meat | ask |  |  | أي نوع لحم مفروم؟ [لحم بقري · لحم غنم · لحم دجاج] |
| ≈ صدور دجاج → chicken breasts | fairly_sure | صدور دجاج → fresh chicken breasts | assume |  |  | أخذته صدور دجاج طازجة |
| ≈ دجاج كامل → whole chicken | fairly_sure | دجاج كامل → fresh whole chicken | assume |  | chicken.fresh.whole | أخذته دجاج كامل طازج |
| ناجتس → chicken nuggets (frozen) | assume | ناجتس → chicken nuggets | assume |  |  | أخذته ناجتس دجاج |
| برجر → burger patties (frozen) | fairly_sure | برجر → burger patties | fairly_sure |  |  | أخذته برجر لحم بقري |
| ≈ ربيان → shrimp | fairly_sure | ربيان → shrimp | assume |  |  | أخذته ربيان طازج |
| ≈ كبة → kibbeh (frozen) | assume | كبة → kibbeh (ready-made) | fairly_sure |  |  | أخذتها كبة جاهزة مجمدة |

**Dabr's reply**:

> هلا، شيكت على السوبرماركتات لك. للأسف الحين أقدر أسعّر بند واحد بس من السبعة.
> 
> أرخص خيار لقيته هو **دجاج كامل** عند **دانوب** داخل الفرع بـ **SAR 17.50** (ناجتس وصدور وغيرها ما لقيتها بالاسم اللي كتبته).
> 
> الباقي: **لحم مفروم** محتاج تقول لي أي نوع، وإذا تبي تفصيل أكثر عن **برجر** و**ربيان** و**كبة** وش نوعها بالضبط؟
> 
> ما لقيت: صدور دجاج، ناجتس، برجر، ربيان، كبة

### categories-dairy

```
الألبان والأجبان :
لبن_ حليب سائل_ حليب بودره _ جبنة كريمي _جبنة نشدر_جبنة موزريلا_جبنة بارميزان_جبنة فيتا_جبن
شرائح_جبن حلوم_ قشطة _ لبنة_ كريمة طبخ _
حليب محلى مركز_ لبن زبادي _ زبدة
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| لبن → laban | assume | لبن → laban (plain) | assume |  | laban.full_fat | أخذته لبن كامل الدسم |
| حليب سائل → fresh milk | assume | حليب سائل → fresh liquid milk | assume |  | milk.fresh.full_fat | أخذته حليب طازج كامل الدسم |
| ≈ حليب بودره → powdered milk | fairly_sure | حليب بودره → powdered milk | assume |  |  | أخذته حليب بودرة عادي |
| جبنة كريمي → cream cheese (jar) | assume | جبنة كريمي → cream cheese | assume |  | cheese.cream.jar | أخذته جبنة كريمي عادية |
| ≈ جبنة نشدر → cheddar cheese | fix_quietly | جبنة نشدر → cheddar cheese | fairly_sure |  |  | أخذته جبنة شيدر عادية |
| جبنة موزريلا → mozzarella | assume | جبنة موزريلا → mozzarella cheese | assume |  |  | أخذته جبنة موزريلا عادية |
| جبنة بارميزان → parmesan | assume | جبنة بارميزان → parmesan cheese | assume |  |  | أخذته جبنة بارميزان عادية |
| جبنة فيتا → feta | assume | جبنة فيتا → feta cheese | assume |  |  | أخذته جبنة فيتا عادية |
| ≈ جبن شرائح → sliced cheese | assume | شرائح جبن → sliced cheese | fairly_sure |  |  | أخذته جبن شرائح عادي |
| جبن حلوم → halloumi | assume | حلوم → halloumi cheese | assume |  |  | أخذته جبن حلوم عادي |
| ≈ قشطة → cream (qishta), can | assume | قشطة → fresh cream (qishta) | fairly_sure |  |  | أخذته قشطة عادية |
| لبنة → labneh | assume | لبنة → labneh | assume |  |  | أخذته لبنة عادية |
| كريمة طبخ → cooking cream | assume | كريمة طبخ → cooking cream | assume |  |  | أخذته كريمة طبخ عادية |
| حليب محلى مركز → sweetened condensed milk | assume | حليب محلى مركز → sweetened condensed milk | assume |  |  | أخذته حليب محلى مركز عادي |
| لبن زبادي → yoghurt | assume | لبن زبادي → plain yoghurt | assume |  | yoghurt | أخذته زبادي عادي |
| زبدة → butter | assume | زبدة → butter | assume |  |  | أخذته زبدة عادية |

**Dabr's reply**:

> أغلب القائمة ما لقيتها في المحلات اللي فحصتها، ولقيت بس 4 أصناف: لبن، حليب سائل، جبنة كريمي، ولبن زبادي. أرخص خيار عندي هو **LuLu** مع التوصيل بـ **SAR 52.45**، والأغراض فيه بـ **SAR 42.45** والتوصيل **SAR 10.00**. تقسيمها بين محلين ما يستاهل لأن الفرق صغير.
> 
> وفي LuLu حليب المراعي 2.85 لتر بـ **SAR 8.90**، وهو أرخص بالوحدة من الحليب اللي في الخيار الأساسي، فإذا تبي حليب سائل تقدر تاخذه بدله. وانتبه إن منتجات اللبن والزبادي في LuLu قريبة من المطلوب، مو نفسها بالضبط.
> 
> ما لقيت: حليب بودرة، جبنة شيدر، موزريلا، بارميزان، فيتا، شرائح جبن، حلوم، قشطة، لبنة، كريمة طبخ، حليب محلى مركز، وزبدة.
> 
> فيه كم افتراض عملتها في القائمة، تقدر تعدلها بالضغط عليها. تبي أدور على الباقي في محلات

### sauces-cheeses

```
الصوصات:
مايونيز
كاتشب
شطه
صوص رانش
خردل
فرنسيه
الأجبان:
جبن مالح
جبن موزريلا
جبن شيدر
جبن سائل
جبن مربعات
جبن كيري
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| مايونيز → mayonnaise | assume | مايونيز → mayonnaise | assume |  |  | أخذته مايونيز عادي |
| كاتشب → ketchup | assume | كاتشب → ketchup | assume |  |  | أخذته كاتشب عادي |
| ≈ شطه → hot sauce | assume | شطه → hot chili sauce (shatta) | fairly_sure |  |  | أخذتها شطة حارة |
| صوص رانش → ranch dressing | assume | صوص رانش → ranch sauce | assume |  |  | أخذته صوص رانش عادي |
| خردل → mustard | assume | خردل → mustard | assume |  |  | أخذته خردل عادي |
| فرنسيه → French dressing | fairly_sure | فرنسيه → French mustard | fairly_sure |  |  | أخذتها خردل فرنسي |
| جبن مالح → salty white cheese | fairly_sure | جبن مالح → salted white brined cheese | fairly_sure |  |  | أخذته جبن أبيض مالح |
| جبن موزريلا → mozzarella | assume | جبن موزريلا → mozzarella cheese | assume |  |  | أخذته جبن موزريلا عادي |
| ≈ جبن شيدر → cheddar | fairly_sure | جبن شيدر → cheddar cheese | assume |  |  | أخذته جبن شيدر عادي |
| ≈ جبن سائل → cheese spread / liquid cheese (jar) | fairly_sure | جبن سائل → liquid cheese sauce | assume |  |  | أخذته جبن سائل عادي |
| جبن مربعات → cheese squares (portions) | assume | جبن مربعات → processed cheese slices | assume |  |  | أخذته جبن مربعات عادي |
| ≈ جبن كيري → Kiri cream cheese portions | assume | جبن كيري → Kiri cream cheese | fairly_sure | Kiri | cheese.cream.jar | أخذته جبن كيري كريمي |

**Dabr's reply**:

> يا خوي، ما قدرت ألقى أي عنصر من الـ12 في المتاجر اللي فحصتها: كارفور، لولو، دانوب، والعثيم. يعني ما عندي أسعار أقارن فيها ولا أقدر أقول لك وين الأرخص الحين.
> 
> جرّب تكتب الأسماء بشكل ثاني، مثل "مايونيز هلمان" أو "جبنة موزاريلا" أو "شيدر"، وأنا أعيد الفحص. وإذا تبي تحدد الماركة أو الحجم، بيكون أدق.

### desserts

```
للحلويات:
قشطه
نستله
حليب مكثف
حليب بودر
دريم ويب
شعيريه باكستانيه
كنافه شعيريه
قشطه جيمر
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| ⚠️ قشطه → cream (qishta), can | assume | قشطه → cream for desserts (unspecified type) | ask |  |  | أي نوع قشطة تبيها؟ [قشطة طازجة · كريمة خفاقة للتحلية · قشطة للطبخ] |
| نستله → Nestlé cream (can) | fairly_sure | نستله → Nestle cream for desserts | fairly_sure | Nestle |  | أخذتها قشطة نستله للحلويات |
| ≈ حليب مكثف → evaporated milk | fairly_sure | حليب مكثف → sweetened condensed milk | assume |  |  | أخذته حليب مكثف محلّى |
| ≈ حليب بودر → powdered milk | fairly_sure | حليب بودر → powdered milk | assume |  |  | أخذته حليب بودرة كامل الدسم |
| دريم ويب → Dream Whip whipped-topping mix | assume | دريم ويب → Dream Whip whipped cream topping | assume | Dream Whip |  | أخذته دريم ويب للخفق |
| ≈ شعيريه باكستانيه → Pakistani (roasted) vermicelli | assume | شعيريه باكستانيه → Pakistani vermicelli (for sheer khurma) | fairly_sure |  |  | أخذتها شعيرية باكستانية رفيعة للحلويات |
| ≈ كنافه شعيريه → kunafa dough (shredded) | assume | كنافه شعيريه → shredded kunafa pastry (kataifi) | fairly_sure |  |  | أخذته كنافة شعيرية جاهزة |
| ≈ قشطه جيمر → gaimar (clotted cream) | assume | قشطه جيمر → Jamer cream | fairly_sure |  |  | أخذتها قشطة ماركة جيمر |

**Dabr's reply** (after 1 number-check retry; rejected: 1):

> يا هلا! شفت قائمة الحلويات، بس للأسف ما قدرت أسعّر شي لحد الحين، لأن كل الأصناف ما لقيتها عندي في المحلات اللي أتابعها (كارفور ولولو والدانوب والعثيم).
> 
> الأصناف اللي ما لقيتها: **نستله**، **حليب مكثف**، **حليب بودر**، **دريم ويب**، **شعيرية باكستانية**، **كنافة شعيرية**، و**قشطة جيمر**. ممكن تجربها بصيغة ثانية، مثلاً "حليب مكثف محلى" أو "دريم ويب للخفق".
> 
> قبل ما أكمل، وش نوع القشطة اللي تبيها؟ قشطة طازجة، ولا كريمة خفاقة للتحلية، ولا قشطة للطبخ؟

### dashes-A

```
مكرونه-شوربة كويكر-رز-سكر-زيت-زبدة-كريمة طبخ-معجون طماطم-دقيق ابيض-دقيق اسمر-سبرنج رول
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| ⚠️ مكرونه → pasta | fairly_sure | مكرونه → pasta (type unspecified) | ask |  |  | أي نوع مكرونه؟ [سباغيتي · مكرونة كوع · بيني] |
| ≈ شوربة كويكر → Quaker oats (for soup) | assume | شوربة كويكر → Quaker oats for soup | fairly_sure | Quaker |  | أخذته شوفان كويكر للشوربة |
| ≈ رز → rice | fairly_sure | رز → rice (default) | assume |  | rice.basmati | أخذته رز بسمتي |
| سكر → white sugar | assume | سكر → white sugar | assume |  | sugar.white | أخذته سكر أبيض عادي |
| ≈ زيت → cooking oil | fairly_sure | زيت → cooking oil (default) | assume |  | oil.vegetable | أخذته زيت نباتي للطبخ |
| زبدة → butter | assume | زبدة → butter | assume |  |  | أخذتها زبدة عادية |
| ≈ كريمة طبخ → cooking cream | assume | كريمة طبخ → cooking cream | fairly_sure |  |  | أخذتها كريمة طبخ عادية |
| معجون طماطم → tomato paste | assume | معجون طماطم → tomato paste | assume |  |  | أخذته معجون طماطم عادي |
| دقيق ابيض → white flour | assume | دقيق ابيض → white flour | assume |  |  | أخذته دقيق أبيض عادي |
| دقيق اسمر → brown (whole-wheat) flour | assume | دقيق اسمر → brown (whole wheat) flour | assume |  |  | أخذته دقيق أسمر (قمح كامل) |
| ≈ سبرنج رول → spring roll pastry sheets | assume | سبرنج رول → spring roll pastry sheets | fairly_sure |  |  | أخذته ورق سبرنج رول |

**Dabr's reply**:

> حياك الله! من الأربعة اللي شفتها، **دانوب** أرخص خيار لك، والمجموع **SAR 55.48** للرز والسكر والزيت، وتقدر تشتريها من الفرع مباشرة. ما لقيت تقسيم أرخص بين متجرين، فالأحسن تروح دانوب وخلاص.
> 
> بس انتبه، الشغل ما خلص: من 11 صنف ما سعّرت إلا 3، وما لقيت باقي الأصناف في المتاجر الأربعة: شوربة كويكر، زبدة، كريمة طبخ، معجون طماطم، دقيق أبيض، دقيق أسمر، وسبرنج رول. الزيت لقيته بس في **دانوب**.
> 
> المكرونة تحتاج أعرف نوعها: **سباغيتي** ولا **مكرونة كوع** ولا **بيني**؟ وبخصوص باقي الأصناف، أخذت لها أشياء عادية، وكلها معلّمة في القائمة، تقدر تغيّرها بالضغط عليها.

### dashes-B

```
بف باستري - بيض حليب بودرة - باكنج بودر - خميرة - نشا - مرقه دجاج - زبادي - رقاق مطبق - رقاق سمبوسة - ليبتون
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| بف باستري → puff pastry (frozen) | assume | بف باستري → puff pastry | assume |  |  | أخذته معجنات بف باستري جاهزة |
| بيض → eggs | assume | بيض → eggs | assume |  | eggs |  |
| ≈ حليب بودرة → powdered milk | fairly_sure | حليب بودرة → powdered full-cream milk | assume |  |  | أخذته حليب بودرة كامل الدسم |
| باكنج بودر → baking powder | assume | باكنج بودر → baking powder | assume |  |  | أخذته بيكنج بودر للخبز |
| ≈ خميرة → instant yeast | assume | خميرة → instant dry yeast | fairly_sure |  |  | أخذتها خميرة جافة فورية |
| نشا → corn starch | assume | نشا → corn starch | assume |  |  | أخذته نشا ذرة |
| ≈ مرقه دجاج → chicken stock cubes | assume | مرقه دجاج → chicken stock (cubes or powder) | fairly_sure |  |  | أخذتها مكعبات مرقة دجاج |
| زبادي → yoghurt | assume | زبادي → plain yoghurt | assume |  | yoghurt |  |
| ≈ رقاق مطبق → mutabbaq pastry sheets | assume | رقاق مطبق → mutabbaq pastry sheets | fairly_sure |  |  | أخذته رقاق عجين للمطبق |
| رقاق سمبوسة → sambousa pastry sheets | assume | رقاق سمبوسة → samosa pastry sheets | assume |  |  | أخذته رقاق عجين للسمبوسة |
| ≈ ليبتون → Lipton black tea bags | fairly_sure | ليبتون → Lipton tea bags | assume | Lipton | tea.black.bags | أخذته أكياس شاي ليبتون |

**Dabr's reply**:

> هلا! قدرت ألقى **3 أصناف** بس من طلبك، والباقي ما لقيته في المتاجر اللي فحصتها.
> 
> أفضل خيار عندي هو **كارفور** بتوصيل بإجمالي **SAR 67.95**، وفيه البيض (**SAR 22.00**) والزبادي (**SAR 9.70**) وليبتون (**SAR 21.25**)، ورسوم التوصيل **SAR 15.00** داخلة فيه. الزبادي اللي لقيته قريب من اللي طلبته مو نفسه بالضبط، فتأكد منه قبل ما تطلب. ما أنصح بتقسيم الطلب على أكثر من متجر لأن الفرق صغير ومو مستاهل المشوار.
> 
> ما لقيت: بف باستري، حليب بودرة، باكنج بودر، خميرة، نشا، مرقه دجاج، رقاق مطبق، رقاق سمبوسة.
> 
> سويت كم افتراض على بعض الأصناف وهي معلّمة في القائمة، تقدر تضغط عليها وتغيّرها. تبي أجرب لك الأصناف اللي ما لقيتها بأسماء ثانية؟

### rice-types

```
طحين
رز
رز مصري
رز بسمتي
حليب بودر
سكر
حمص
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| طحين → white flour | assume | طحين → wheat flour | assume |  |  | أخذته طحين قمح عادي |
| ✓ (heading) رز → (heading for the rice types below) | fairly_sure | — |  |  |  |  |
| رز مصري → Egyptian rice | assume | رز مصري → Egyptian rice | assume |  | rice.egyptian |  |
| رز بسمتي → basmati rice | assume | رز بسمتي → basmati rice | assume |  | rice.basmati |  |
| ≈ حليب بودر → powdered milk | fairly_sure | حليب بودر → powdered milk | assume |  |  | أخذته حليب بودرة كامل الدسم |
| سكر → white sugar | assume | سكر → white sugar | assume |  | sugar.white | أخذته سكر أبيض |
| حمص → chickpeas | ask | حمص → chickpeas or hummus | ask |  |  | أي نوع حمص تبي؟ [حمص حب ناشف · حمص معلب جاهز · معجون حمص (حمص طحينة)] |

**Dabr's reply**:

> أهلين! قدرت أجيب لك ثلاثة من الأصناف من **Danube** بإجمالي **SAR 65.48**، وهذا أرخص خيار عندي بين المحلات اللي شفتها (Carrefour وLuLu وDanube وOthaim)، وما فيه داعي لمحل ثاني لأن التقسيم ما بيوفر شي يُذكر.
> 
> الرز المصري والبسمتي والسكر كلها موجودة عندهم، وإذا تبي الرز المصري بالذات فهو موجود في Danube بس.
> 
> ما لقيت **طحين** و**حليب بودر** في المحلات اللي فحصتها. وحمص: أي نوع تبيه؟ حب ناشف، معلب جاهز، ولا معجون حمص؟
> 
> عملت بعض الافتراضات (طحين قمح عادي، حليب بودرة كامل الدسم، سكر أبيض)، وهي معلّمة في القائمة، تقدر تغيّرها بالضغط عليها.

### one-line

```
صدور دجاج مو مثلجة و حليب و لبن
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| صدور دجاج مو مثلجة → chicken breasts, fresh (not frozen) | assume | صدور دجاج مو مثلجة → fresh chicken breasts | assume |  |  | أخذتها صدور دجاج طازجة مو مجمدة |
| حليب → fresh milk | assume | حليب → fresh full-fat milk | assume |  | milk.fresh.full_fat | أخذته حليب طازج كامل الدسم |
| ≈ لبن → laban | assume | لبن → laban (full-fat) | fairly_sure |  | laban.full_fat | أخذته لبن كامل الدسم |

**Dabr's reply**:

> أبشر، **Othaim** أرخص خيار لك: الحليب واللبن كلهم عنده بـ **SAR 12.95**، وما تحتاج تروح لمكان ثاني. ما لقيت صدور دجاج طازجة مو مجمدة في المحلات اللي شفتها. الحليب هو **Nadec** لتر، واللبن **Almarai** 2 لتر، وهذي أقرب الخيارات لطلبك. إذا تبي حليب أكثر، **LuLu** عنده Almarai 2.85 لتر بـ **SAR 8.90**، وهو أوفر بالنسبة للتر بفرق 34% تقريباً.
> 
> ما لقيت: صدور دجاج مو مثلجة

### fruit-vague

```
كزبرة
جرجير
حليب
فاكهة
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| كزبرة → coriander, bunch | assume | كزبرة → fresh coriander | assume |  | produce.coriander | أخذتها كزبرة خضرا طازجة |
| جرجير → rocket (arugula), bunch | assume | جرجير → fresh arugula | assume |  |  | أخذته جرجير أخضر طازج |
| حليب → fresh milk | assume | حليب → fresh full-fat milk | assume |  | milk.fresh.full_fat | أخذته حليب طازج كامل الدسم |
| فاكهة → fruit (which?) | ask | فاكهة → fruit (type unspecified) | ask |  |  | أي فاكهة تبيها؟ [موز · تفاح · برتقال · عنب] |

**Dabr's reply**:

> أبشر! الكزبرة والحليب موجودين عند **LuLu** بس بالتوصيل، والمجموع **SAR 15.70** (المشتريات **SAR 5.70** + التوصيل **SAR 10.00**). وتقسيمها على محلين ما يطلع أرخص، فـ LuLu هو الخيار المناسب الحين.
> 
> جرجير ما لقيته في أي محل من اللي شيكت عليهم، فتجاهلته.
> 
> وإذا تبي الحليب أرخص بالنسبة للّتر، ألبان المراعي 2.85 لتر عند **LuLu** بـ **SAR 8.90**، وهو أرخص بالنسبة للّتر بـ 34%.
> 
> أي فاكهة تبيها؟ موز ولا تفاح ولا برتقال ولا عنب؟
> 
> وفيه افتراضات مني على بعض الأصناف (مثل كزبرة خضرا طازجة وحليب كامل الدسم)، وهي معلّمة في القائمة، وتقدر تغيّرها بالضغط عليها.

### chicken-mix

```
صدور رويال ١٠
كرتون دجاج
٣ حبات دجاج مبرد
زبادي
حليب
لبنة
رانش

اجبان
فاكهة
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| صدور رويال ١٠ → chicken breasts | fairly_sure | صدور رويال ١٠ → chicken breasts (about 10 in total) | fairly_sure |  |  | أخذتها صدور دجاج طازج |
| ⚠️ كرتون دجاج → frozen whole chicken, carton | fairly_sure | كرتون دجاج → carton of chicken | ask |  |  | أي نوع دجاج في الكرتون؟ [دجاج مجمد · دجاج طازج] |
| ٣ حبات دجاج مبرد → whole chicken, fresh chilled | assume | ٣ حبات دجاج مبرد → whole chilled chickens | assume |  | chicken.fresh.whole |  |
| زبادي → yoghurt | assume | زبادي → plain yoghurt | assume |  | yoghurt | أخذته زبادي عادي |
| حليب → fresh milk | assume | حليب → fresh full-fat milk | assume |  | milk.fresh.full_fat | أخذته حليب طازج كامل الدسم |
| لبنة → labneh | assume | لبنة → labneh | assume |  |  | أخذتها لبنة عادية |
| رانش → ranch dressing | assume | رانش → ranch dressing | assume |  |  | أخذته صوص رانش عادي |
| اجبان → cheese (which?) | ask | اجبان → cheese (type unspecified) | ask |  |  | أي نوع جبن تبيه؟ [جبن شرائح · جبن مثلثات · جبن كريمي · جبن موزاريلا] |
| فاكهة → fruit (which?) | ask | فاكهة → fruit (type unspecified) | ask |  |  | أي فاكهة؟ [موز · تفاح · برتقال · عنب] |

**Dabr's reply**:

> هلا! أحسن خيار لطلبك الحين هو **LuLu** بتوصيل بـ **SAR 73.70**، وفيها التوصيل **SAR 10.00**. التقسيم على أكثر من محل ما يستاهل الوقفة الإضافية، فخلها في مكان واحد.
> 
> النتيجة تغطي 3 أصناف بس من 9: الدجاج المبرد والزبادي والحليب. وإذا تبي حليب أرخص بالوحدة، علبة LuLu 2.85 لتر بـ **SAR 8.90** أرخص بالوحدة بحوالي 34% من علبة الـ 1 لتر.
> 
> عشان أكمل، أي نوع دجاج تبيه في الكرتون، مجمد ولا طازج؟ وأي جبن وأي فاكهة؟
> 
> افترضت بعض الأشياء في القائمة، وهي معلّمة فيها، تقدر تضغط عليها وتغيّرها.
> ما لقيت: صدور رويال ١٠، لبنة، رانش.

### herbs-conditional

```
كزبرة
بصل اخضر
نعناع رمان
ليمون
صنوبر (لو سعره زين)
بلسم
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| كزبرة → coriander, bunch | assume | كزبرة → fresh coriander | assume |  | produce.coriander | أخذتها كزبرة طازجة |
| بصل اخضر → green onion, bunch | assume | بصل اخضر → green onions | assume |  | produce.onion.green | أخذته بصل أخضر طازج |
| ≈ نعناع رمان → mint + pomegranate (two items) | fairly_sure | نعناع → fresh mint | assume |  | produce.mint | أخذته نعناع طازج |
| ↳ نعناع رمان → mint + pomegranate (two items) | fairly_sure | رمان → pomegranate | assume |  | produce.pomegranate | أخذته رمان طازج |
| ليمون → lemons | assume | ليمون → lemons | assume |  | produce.lemon | أخذته ليمون طازج |
| صنوبر (لو سعره زين) → pine nuts | conditional | صنوبر (لو سعره زين) → pine nuts | conditional |  |  | أخذته صنوبر، بس لو سعره مناسب |
| ⚠️ بلسم → hair conditioner | fairly_sure | بلسم → balm (unclear type) | ask |  |  | أي نوع بلسم تقصد؟ [بلسم شفايف · بلسم شعر · بلسم جسم] |

**Dabr's reply** (after 1 number-check retry; rejected: 100):

> عطيتك أرخص خيار بين المحلات اللي شفتها: **دانوب** في المحل بـ **SAR 16.69**، وفيه البصل الأخضر والنعناع والرمان والليمون. بس الكزبرة مو موجودة عندهم.
> 
> لو تبيها مع الباقي من **لولو** بالتوصيل، يصير المجموع **SAR 27.69**، يعني **SAR 11.00** زيادة. أغلبها رسوم التوصيل **SAR 10.00** على كزبرة سعرها **SAR 1.00**. برأيي ما تستاهل الزيادة، الأحسن تشتريها من مكان ثاني لو تحتاجها بس.
> 
> الصنوبر ما لقيته في المحلات اللي شفتها. والنعناع والكزبرة اللي لقيتها قريبة من اللي طلبته مو مطابقة تماماً، فتأكد منها لما تشوفها.
> 
> وبلسم، أي نوع تقصد: شفايف، شعر، ولا جسم؟ لو حددته أكمل لك الحساب. وافترضت إن الخضار والفواكه طازجة، وهي معلمة في القائمة لو تبي تغيرها.

## claude-sonnet-5-5

### ramadan-A

```
قائمة مقاضي رمضان
شوربة كويكر
مكرونه قودي كيس
فيمتو،تانج,سنكويك
قشطة تاج او مراعي +دريم ويب جبن كيري وجبن مثلثات
كرتون بسكوت شاي اولكر
حليب نيدو+مهلبيه
جلي +كريم كراميل +جلي بقري
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| شوربة كويكر → Quaker oats (for soup) | assume | شوربة كويكر → Quaker oats (for soup) | assume | Quaker |  | أخذته شوفان كويكر للشوربة |
| مكرونه قودي كيس → pasta, bag | fairly_sure | مكرونه قودي كيس → Goody pasta, bag | fairly_sure | Goody | pasta.spaghetti | أخذتها مكرونة قودي سباغيتي، كيس |
| فيمتو → Vimto cordial | assume | فيمتو → Vimto cordial | assume | Vimto |  | أخذته عصير فيمتو مركز |
| تانج → Tang powdered drink | fairly_sure | تانج → Tang powdered drink | fairly_sure | Tang |  | أخذته تانج بودرة بنكهة البرتقال |
| سنكويك → Sun Quick cordial | fairly_sure | سنكويك → Sunquick juice concentrate | fairly_sure | Sunquick |  | أخذته سن كويك مركز بنكهة البرتقال |
| قشطة تاج او مراعي → cream (qishta), can | assume | قشطة تاج او مراعي → Cream (qishta), Tag or Almarai | assume | Tag, Almarai |  | أخذتها قشطة، تاج أو مراعي أيهم |
| دريم ويب → Dream Whip whipped-topping mix | assume | دريم ويب → Dream Whip whipped topping mix | assume | Dream Whip |  | أخذته دريم ويب كريمة مخفوقة |
| جبن كيري → Kiri cream cheese portions | assume | جبن كيري → Kiri cream cheese | assume | Kiri |  | أخذته جبن كيري |
| ≈ جبن مثلثات → cheese triangles | fairly_sure | جبن مثلثات → Triangle processed cheese | assume |  |  | أخذته جبن مثلثات عادي |
| كرتون بسكوت شاي اولكر → Ulker tea biscuits, carton | assume | كرتون بسكوت شاي اولكر → Ulker tea biscuits, carton | assume | Ulker |  | أخذته كرتون بسكوت شاي أولكر |
| حليب نيدو → powdered milk | assume | حليب نيدو → Nido powdered milk | assume | Nido |  | أخذته حليب نيدو بودرة |
| ≈ مهلبيه → muhallabia (milk pudding) mix | fairly_sure | مهلبيه → Muhallabia dessert mix | assume |  |  | أخذتها مهلبية جاهزة للتحضير |
| جلي → jelly powder | fairly_sure | جلي → Jelly dessert powder | fairly_sure |  |  | أخذته جلي بودرة للحلويات |
| كريم كراميل → creme caramel mix | assume | كريم كراميل → Creme caramel dessert mix | assume |  |  | أخذته كريم كراميل جاهز للتحضير |
| جلي بقري → gelatin powder (beef) | fairly_sure | جلي بقري → Beef gelatin | fairly_sure |  |  | أخذته جيلاتين بقري |

**Dabr's reply**:

> رمضان كريم! 🌙 بصراحة النتيجة هذي ناقصة: ما طلع لي سعر إلا لصنف واحد من قائمتك.
> 
> مكرونة **Goody Spaghetti 450g** عند **Othaim** (من المحل) بعرض اشتر 3 وادفع 2، و3 أكياس بـ **SAR 7.40**. التطابق متوسط، فتأكد من الصنف في القائمة تحت قبل لا تعتمد عليه.
> 
> ما لقيت: شوربة كويكر، فيمتو، تانج، سنكويك، قشطة تاج أو مراعي، دريم ويب، جبن كيري، جبن مثلثات، كرتون بسكوت شاي أولكر، حليب نيدو، مهلبية، جلي، كريم كراميل، جلي بقري.
> 
> حطيت كم افتراض على الأصناف وهي معلّمة في القائمة، تقدر تضغط وتغيّرها. تبيني أعيد البحث بأسماء أو ماركات ثانية؟

### ramadan-B

```
قائمة مقاضي رمضان
زيت عربي او زيت العافيه
كيس دقيق ابيض فوم او الكويتي معجون طماطم +خميره فوريه
سميد +جوز الهند +بايكنج بودر فانيلا
مكعبات ماجي +زبده
رز+سكر+تووونه
كرتون تمررر
سمبوسه العسكر
لحم مفرررم دجاج ١٠حبات
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| ≈ زيت عربي او زيت العافيه → cooking oil | assume | زيت عربي او زيت العافيه → cooking oil (Al Arabi or Afia) | fairly_sure | Al Arabi, Afia | oil.vegetable | أخذته زيت نباتي للطبخ، عربي أو العافية |
| ≈ كيس دقيق ابيض فوم او الكويتي → white flour, bag | assume | كيس دقيق ابيض فوم او الكويتي → white flour, bag (Foam or Al Kuwaiti) | fairly_sure | Foam, Al Kuwaiti |  | أخذته دقيق أبيض، فوم أو الكويتي |
| معجون طماطم → tomato paste | assume | معجون طماطم → tomato paste | assume |  |  | أخذته معجون طماطم عادي |
| خميره فوريه → instant yeast | assume | خميره فوريه → instant yeast | assume |  |  | أخذتها خميرة فورية |
| ≈ سميد → semolina | fairly_sure | سميد → semolina | assume |  |  | أخذته سميد عادي |
| جوز الهند → desiccated coconut | assume | جوز الهند → desiccated coconut | assume |  |  | أخذته جوز هند مبشور |
| بايكنج بودر → baking powder | assume | بايكنج بودر → baking powder | assume |  |  | أخذته بيكنج باودر عادي |
| فانيلا → vanilla (powder/sachets) | fairly_sure | فانيلا → vanilla | fairly_sure |  |  | أخذتها فانيلا بودرة للحلويات |
| مكعبات ماجي → stock cubes | fairly_sure | مكعبات ماجي → Maggi stock cubes | fairly_sure | Maggi |  | أخذتها مكعبات ماجي نكهة دجاج |
| زبده → butter | assume | زبده → butter | assume |  |  | أخذتها زبدة عادية |
| ≈ رز → rice | fairly_sure | رز → basmati rice | assume |  | rice.basmati | أخذته رز بسمتي |
| سكر → white sugar | assume | سكر → white sugar | assume |  | sugar.white | أخذته سكر أبيض |
| تووونه → canned tuna | fix_quietly | تووونه → canned tuna | fix_quietly |  |  | قرأتها تونة معلبة |
| كرتون تمررر → dates, box | ask | كرتون تمررر → carton of dates | ask |  |  | أي نوع تمر؟ [سكري · خلاص · عجوة · مجدول · صقعي] |
| سمبوسه العسكر → sambousa pastry sheets | fairly_sure | سمبوسه العسكر → Al Askar samosa pastry sheets | fairly_sure | Al Askar |  | أخذتها رقائق سمبوسة العسكر |
| ≈ لحم مفرررم → minced meat | fairly_sure | لحم مفرررم → minced meat | fix_quietly |  |  | قرأتها لحم مفروم بقري |
| دجاج ١٠حبات → whole chicken | fairly_sure | دجاج ١٠حبات → whole chickens | fairly_sure |  | chicken.frozen.whole | أخذته دجاج كامل مجمد |

**Dabr's reply**:

> رمضان كريم! دورت لك في **Carrefour** و**LuLu** و**Danube** و**Othaim**، وللحين قدرت أسعّر 3 أغراض بس: الرز والسكر والدجاج. أفضل سعر لها عند **Carrefour** بالتوصيل: **SAR 152.50** شامل التوصيل **SAR 15.00**. وتقسيمها على أكثر من متجر ما يستاهل.
> 
> أي نوع تمر تبي؟ اختر من الخيارات تحت، والنتيجة الحين تغطي باقي الأغراض بس. وبعض الأغراض حطيت لها افتراضات وهي معلمة في القائمة، تقدر تغيرها بالضغط عليها.
> 
> ما لقيت: زيت عربي أو العافية، دقيق فوم أو الكويتي، معجون طماطم، خميرة فورية، سميد، جوز الهند، بيكنج باودر، فانيلا، مكعبات ماجي، زبدة، تونة، سمبوسة العسكر، لحم مفروم.

### categories-meat

```
اللحوم والدواجن : •
لحم مفروم _ صدور دجاج_ دجاج كامل _ ناجتس
_برجر_ربيان_ كبة
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| ⚠️ لحم مفروم → minced meat | fairly_sure | لحم مفروم → minced meat | ask |  |  | أي لحم مفروم؟ [غنم · بقر · عجل] |
| صدور دجاج → chicken breasts | fairly_sure | صدور دجاج → chicken breasts | fairly_sure |  |  | أخذتها صدور دجاج طازجة |
| دجاج كامل → whole chicken | fairly_sure | دجاج كامل → whole chicken | fairly_sure |  | chicken.fresh.whole | أخذته دجاج كامل طازج |
| ناجتس → chicken nuggets (frozen) | assume | ناجتس → chicken nuggets | assume |  |  | أخذتها ناجتس دجاج مجمدة |
| برجر → burger patties (frozen) | fairly_sure | برجر → burger patties | fairly_sure |  |  | أخذته برجر لحم مجمد |
| ربيان → shrimp | fairly_sure | ربيان → shrimp | fairly_sure |  |  | أخذته ربيان مجمد |
| كبة → kibbeh (frozen) | assume | كبة → kibbeh | assume |  |  | أخذتها كبة مجمدة جاهزة |

**Dabr's reply**:

> أبشر، الحين طلع لي بس الدجاج الكامل: **Entaj Fresh Chicken 1kg** من **Danube** بـ **SAR 17.50**، وهو الأرخص بين المتاجر اللي شيكت عليها (Carrefour وLuLu وDanube وOthaim).
> 
> اللحم المفروم أحتاج أعرف نوعه عشان أسعّره: غنم، بقر، ولا عجل؟ الاختيارات تحت. النتيجة الحين تغطي باقي الأغراض بس، وأضيف المفروم أول ما تحدد.
> 
> أخذت كم افتراض (طازج للدجاج والصدور، ومجمد للناجتس والبرجر والربيان والكبة) وهي معلّمة في القائمة، وتقدر تغيّرها بالضغط عليها.
> 
> ما لقيت: صدور دجاج، ناجتس، برجر، ربيان، كبة.

### categories-dairy

```
الألبان والأجبان :
لبن_ حليب سائل_ حليب بودره _ جبنة كريمي _جبنة نشدر_جبنة موزريلا_جبنة بارميزان_جبنة فيتا_جبن
شرائح_جبن حلوم_ قشطة _ لبنة_ كريمة طبخ _
حليب محلى مركز_ لبن زبادي _ زبدة
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| لبن → laban | assume | لبن → laban (buttermilk drink), full-fat | assume |  | laban.full_fat | أخذته لبن عادي كامل الدسم |
| حليب سائل → fresh milk | assume | حليب سائل → fresh full-fat milk | assume |  | milk.fresh.full_fat | أخذته حليب طازج كامل الدسم |
| ≈ حليب بودره → powdered milk | fairly_sure | حليب بودره → powdered milk | assume |  |  | أخذته حليب بودرة عادي |
| ≈ جبنة كريمي → cream cheese (jar) | assume | جبنة كريمي → cream cheese spread (jar) | fairly_sure |  | cheese.cream.jar | أخذته جبنة كريمي علبة (تدهن) |
| ≈ جبنة نشدر → cheddar cheese | fix_quietly | جبنة نشدر → cheddar cheese | assume |  |  | أخذته جبنة شيدر |
| جبنة موزريلا → mozzarella | assume | جبنة موزريلا → mozzarella cheese | assume |  |  | أخذته جبنة موزاريلا |
| جبنة بارميزان → parmesan | assume | جبنة بارميزان → parmesan cheese | assume |  |  | أخذته جبنة بارميزان |
| جبنة فيتا → feta | assume | جبنة فيتا → feta cheese | assume |  |  | أخذته جبنة فيتا |
| جبن شرائح → sliced cheese | assume | جبن شرائح → sliced cheese | assume |  |  | أخذته جبن شرائح |
| جبن حلوم → halloumi | assume | جبن حلوم → halloumi cheese | assume |  |  | أخذته جبن حلوم |
| قشطة → cream (qishta), can | assume | قشطة → qishta (clotted cream) | assume |  |  | أخذته قشطة عادية |
| لبنة → labneh | assume | لبنة → labneh | assume |  |  | أخذته لبنة عادية |
| كريمة طبخ → cooking cream | assume | كريمة طبخ → cooking cream | assume |  |  | أخذته كريمة طبخ |
| حليب محلى مركز → sweetened condensed milk | assume | حليب محلى مركز → sweetened condensed milk | assume |  |  | أخذته حليب مركز محلى (معلب) |
| لبن زبادي → yoghurt | assume | لبن زبادي → plain yoghurt | assume |  | yoghurt | أخذته زبادي سادة |
| زبدة → butter | assume | زبدة → butter | assume |  |  | أخذته زبدة عادية |

**Dabr's reply**:

> أرخص خيار لقيته بين Carrefour وLuLu وDanube وOthaim هو **LuLu** (توصيل)، وإجمالي الأغراض اللي لقيتها **SAR 52.45** مع رسوم التوصيل **SAR 10.00**. لقيت أسعار 4 أغراض بس من 16: اللبن، الحليب السائل، الجبنة الكريمي، واللبن الزبادي. وما يستاهل تفرّقها على محل ثاني، الفرق ما يسوى الوقفة.
> 
> نصيحة: لو تبي قيمة أحسن في الحليب، عند LuLu حليب Almarai Full Fat Fresh Milk 2.85L بـ **SAR 8.90**، وسعر اللتر فيه أوفر بـ 34% من عبوة اللتر. إجماليه أعلى طبعًا، لكن القيمة أحسن.
> 
> حطيت كم افتراض على الأنواع (مثل لبن عادي كامل الدسم وجبنة كريمي علبة)، وكلها معلّمة في القائمة وتقدر تغيّرها بالضغط عليها.
> 
> ما لقيت: حليب بودره، جبنة نشدر، جبنة موزريلا، جبنة بارميزان، جبنة فيتا، جبن شرائح، جبن حلوم، قشطة، لبنة، كريمة طبخ، حليب محلى مركز، زبدة.

### sauces-cheeses

```
الصوصات:
مايونيز
كاتشب
شطه
صوص رانش
خردل
فرنسيه
الأجبان:
جبن مالح
جبن موزريلا
جبن شيدر
جبن سائل
جبن مربعات
جبن كيري
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| مايونيز → mayonnaise | assume | مايونيز → Mayonnaise | assume |  |  | أخذته مايونيز عادي |
| كاتشب → ketchup | assume | كاتشب → Tomato ketchup | assume |  |  | أخذته كاتشب طماطم عادي |
| شطه → hot sauce | assume | شطه → Hot chili sauce | assume |  |  | أخذته صوص شطة حار |
| صوص رانش → ranch dressing | assume | صوص رانش → Ranch sauce | assume |  |  | أخذته صوص رانش |
| خردل → mustard | assume | خردل → Mustard | assume |  |  | أخذته خردل عادي |
| فرنسيه → French dressing | fairly_sure | فرنسيه → French dressing/sauce | fairly_sure |  |  | أخذته صوص فرنسي (دريسنق) |
| جبن مالح → salty white cheese | fairly_sure | جبن مالح → Salty cheese | fairly_sure |  |  | أخذته جبن مالح (أبيض مملح) |
| جبن موزريلا → mozzarella | assume | جبن موزريلا → Mozzarella cheese | assume |  |  | أخذته جبن موزاريلا |
| ≈ جبن شيدر → cheddar | fairly_sure | جبن شيدر → Cheddar cheese | assume |  |  | أخذته جبن شيدر |
| جبن سائل → cheese spread / liquid cheese (jar) | fairly_sure | جبن سائل → Liquid cheese (cheese sauce) | fairly_sure |  |  | أخذته صوص جبن سائل |
| ≈ جبن مربعات → cheese squares (portions) | assume | جبن مربعات → Square sliced cheese | fairly_sure |  |  | أخذته جبن مربعات (شرائح) |
| جبن كيري → Kiri cream cheese portions | assume | جبن كيري → Kiri cream cheese | assume | Kiri |  | أخذته جبن كيري مربعات/قطع |

**Dabr's reply** (after 1 number-check retry; rejected: 24):

> والله يا صديقي دورت في **Carrefour** و**LuLu** و**Danube** و**Othaim**، وما طلع لي سعر لأي صنف من القائمة الحين، فما أقدر أقول لك وين الأرخص.
> 
> جرب تعيد الإرسال بعد شوي، أو اكتب الأصناف بماركة أو حجم محدد (مثل "مايونيز هاينز" أو "جبن كيري مربعات")، وبعدها أرجع أدور لك.
> 
> ما لقيت: مايونيز، كاتشب، شطه، صوص رانش، خردل، فرنسيه، جبن مالح، جبن موزريلا، جبن شيدر، جبن سائل، جبن مربعات، جبن كيري.

### desserts

```
للحلويات:
قشطه
نستله
حليب مكثف
حليب بودر
دريم ويب
شعيريه باكستانيه
كنافه شعيريه
قشطه جيمر
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| قشطه → cream (qishta), can | assume | قشطه → Cream (qishta), for desserts | assume |  |  | أخذتها قشطة علبة عادية للحلويات |
| نستله → Nestlé cream (can) | fairly_sure | نستله → Nestlé cream (for desserts) | fairly_sure | Nestle |  | أخذتها قشطة نستله للحلويات |
| ≈ حليب مكثف → evaporated milk | fairly_sure | حليب مكثف → Condensed milk | assume |  |  | أخذته حليب مكثف محلى عادي |
| ≈ حليب بودر → powdered milk | fairly_sure | حليب بودر → Powdered milk | assume |  |  | أخذته حليب بودرة كامل الدسم |
| دريم ويب → Dream Whip whipped-topping mix | assume | دريم ويب → Dream Whip whipped topping mix | assume | Dream Whip |  | أخذته دريم ويب بودرة الكريمة المخفوقة |
| شعيريه باكستانيه → Pakistani (roasted) vermicelli | assume | شعيريه باكستانيه → Pakistani vermicelli | assume |  |  | أخذتها شعيرية باكستانية للحلويات |
| ≈ كنافه شعيريه → kunafa dough (shredded) | assume | كنافه شعيريه → Kunafa vermicelli dough (shredded phyllo) | fairly_sure |  |  | أخذتها عجينة كنافة شعرية |
| ≈ قشطه جيمر → gaimar (clotted cream) | assume | قشطه جيمر → Gimmer cream (qishta) | fairly_sure |  |  | أخذتها قشطة جيمر (قيمر) |

**Dabr's reply**:

> والله ما قدرت أطلع لك أسعار لهذي القائمة هالمرة، دورت في **Carrefour** و**LuLu** و**Danube** و**Othaim** وما طلع لي أي صنف منها.
> 
> ما لقيت: قشطه، نستله، حليب مكثف، حليب بودر، دريم ويب، شعيريه باكستانيه، كنافه شعيريه، قشطه جيمر
> 
> تبيني أعيد البحث بأسماء أو ماركات أدق؟ مثلًا "قشطة نستله علبة" أو "حليب مكثف نادك"، وأحيانًا تفرق الصياغة.

### dashes-A

```
مكرونه-شوربة كويكر-رز-سكر-زيت-زبدة-كريمة طبخ-معجون طماطم-دقيق ابيض-دقيق اسمر-سبرنج رول
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| مكرونه → pasta | fairly_sure | مكرونه → pasta (spaghetti) | fairly_sure |  | pasta.spaghetti | أخذتها سباغيتي |
| شوربة كويكر → Quaker oats (for soup) | assume | شوربة كويكر → Quaker oats (for soup) | assume | Quaker |  | أخذتها شوفان كويكر للشوربة |
| ≈ رز → rice | fairly_sure | رز → basmati rice | assume |  | rice.basmati | أخذته رز بسمتي |
| سكر → white sugar | assume | سكر → white sugar | assume |  | sugar.white | أخذته سكر أبيض |
| زيت → cooking oil | fairly_sure | زيت → vegetable oil | fairly_sure |  | oil.vegetable | أخذته زيت نباتي |
| زبدة → butter | assume | زبدة → butter | assume |  |  | أخذتها زبدة عادية |
| كريمة طبخ → cooking cream | assume | كريمة طبخ → cooking cream | assume |  |  | أخذتها كريمة طبخ |
| معجون طماطم → tomato paste | assume | معجون طماطم → tomato paste | assume |  |  | أخذته معجون طماطم |
| دقيق ابيض → white flour | assume | دقيق ابيض → white flour | assume |  |  | أخذته دقيق أبيض |
| دقيق اسمر → brown (whole-wheat) flour | assume | دقيق اسمر → brown (whole wheat) flour | assume |  |  | أخذته دقيق أسمر |
| ⚠️ سبرنج رول → spring roll pastry sheets | assume | سبرنج رول → spring rolls | ask |  |  | أي نوع سبرنج رول؟ [عجينة سبرنج رول (شرائح) · سبرنج رول جاهز مجمد] |

**Dabr's reply**:

> الحين لقيت أسعار 4 أصناف بس من 11. أرخص محل لأغلبها **Danube**: الرز والسكر والزيت بـ **SAR 55.48**، لكن ما عندهم المكرونة. 
> 
> لو تبي المكرونة، تكملها من **Othaim** بـ **SAR 7.40** (سباغيتي Goody 450g، 3 أكياس بعرض اشتر 3 وادفع 2)، ويصير المجموع **SAR 62.88** من محلين. رأيي: إذا كنت ماشي لـ Danube أصلًا وما يضايقك المرور على Othaim، يستاهل لأنه مبلغ صغير. وإذا بتتعب عشان صنف واحد، خلّ المكرونة لوقت ثاني. وانتبه إن المكرونة تطابقها متوسط، لأني أخذتها سباغيتي.
> 
> أخذت كم افتراض في الباقي وهي معلّمة في القائمة (اضغط عليها تغيّرها).
> 
> وسؤال عن السبرنج رول: تبيه عجينة شرائح ولا جاهز مجمد؟ لين تحدد، النتيجة تغطي باقي الأغراض بس.
> 
> ما لقيت: شوربة كويكر، زبدة، كريمة طبخ، معجون طماطم، دقيق أبيض، دقيق أسمر.

### dashes-B

```
بف باستري - بيض حليب بودرة - باكنج بودر - خميرة - نشا - مرقه دجاج - زبادي - رقاق مطبق - رقاق سمبوسة - ليبتون
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| بف باستري → puff pastry (frozen) | assume | بف باستري → puff pastry sheets | assume |  |  | أخذته عجينة بف باستري جاهزة مجمدة |
| بيض → eggs | assume | بيض → eggs | assume |  | eggs | أخذته بيض طازج عادي |
| ≈ حليب بودرة → powdered milk | fairly_sure | حليب بودرة → powdered milk | assume |  |  | أخذته حليب بودرة كامل الدسم |
| باكنج بودر → baking powder | assume | باكنج بودر → baking powder | assume |  |  | أخذته باكنج باودر للخبز |
| ≈ خميرة → instant yeast | assume | خميرة → instant dry yeast | fairly_sure |  |  | أخذتها خميرة فورية جافة |
| ≈ نشا → corn starch | assume | نشا → cornstarch | fairly_sure |  |  | أخذته نشا الذرة |
| ≈ مرقه دجاج → chicken stock cubes | assume | مرقه دجاج → chicken stock cubes | fix_quietly |  |  | أخذتها مرقة دجاج مكعبات |
| زبادي → yoghurt | assume | زبادي → plain yoghurt | assume |  | yoghurt | أخذته زبادي سادة |
| رقاق مطبق → mutabbaq pastry sheets | assume | رقاق مطبق → frozen pastry sheets for mutabbaq | assume |  |  | أخذته عجينة رقائق للمطبق مجمدة |
| رقاق سمبوسة → sambousa pastry sheets | assume | رقاق سمبوسة → frozen samosa pastry sheets | assume |  |  | أخذته رقائق سمبوسة مجمدة |
| ليبتون → Lipton black tea bags | fairly_sure | ليبتون → Lipton black tea bags | fairly_sure | Lipton | tea.black.bags | أخذته شاي ليبتون أكياس |

**Dabr's reply**:

> لقيت لك 3 أغراض بس من 11، وأرخصها من **Carrefour** بالتوصيل: **SAR 67.95** للكل. منها **SAR 52.95** للأغراض و**SAR 15.00** توصيل. البيض (30 حبة) بـ **SAR 22.00**، والزبادي من المراعي 1 كيلو بـ **SAR 9.70**، وليبتون 100 كيس بـ **SAR 21.25**.
> 
> كل الأغراض الثلاثة موجودة عند Carrefour، وتقسيمها على متجر ثاني ما يستاهل. الأرخص هنا يعني بين المتاجر اللي شيكت عليها: Carrefour وLuLu وDanube وOthaim.
> 
> حطيت افتراضات على الأنواع (مثل بيض طازج عادي وشاي ليبتون أكياس)، وهي معلّمة في القائمة وتقدر تغيّرها بالضغط عليها.
> 
> ما لقيت: بف باستري، حليب بودرة، باكنج بودر، خميرة، نشا، مرقه دجاج، رقاق مطبق، رقاق سمبوسة.

### rice-types

```
طحين
رز
رز مصري
رز بسمتي
حليب بودر
سكر
حمص
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| طحين → white flour | assume | طحين → all-purpose white flour | assume |  |  | أخذته طحين أبيض عادي |
| ✓ (heading) رز → (heading for the rice types below) | fairly_sure | — |  |  |  |  |
| رز مصري → Egyptian rice | assume | رز مصري → Egyptian rice | assume |  | rice.egyptian | أخذته رز مصري |
| رز بسمتي → basmati rice | assume | رز بسمتي → basmati rice | assume |  | rice.basmati | أخذته رز بسمتي |
| ≈ حليب بودر → powdered milk | fairly_sure | حليب بودر → powdered milk | assume |  |  | أخذته حليب بودرة عادي |
| سكر → white sugar | assume | سكر → white sugar | assume |  | sugar.white | أخذته سكر أبيض ناعم |
| ⚠️ حمص → chickpeas | ask | حمص → dried chickpeas | fairly_sure |  |  | أخذته حمص حب ناشف |

**Dabr's reply**:

> أبشر، **Danube** هو الأرخص بين المتاجر اللي قارنتها (Carrefour وLuLu وDanube وOthaim)، والإجمالي **SAR 65.48** للأغراض اللي لقيتها، وكلها متوفرة عندهم. ما فيه تقسيم بين محلين يطلع أرخص، فخلّها من محل واحد وارتاح. الرز المصري ما لقيته إلا عند **Danube**.
> 
> حطيت بعض الافتراضات على الأصناف وهي معلّمة في القائمة، تقدر تضغط عليها وتغيّرها.
> 
> ما لقيت: طحين، حليب بودر، حمص
> 
> تبغاني أدوّر لك على هذي الثلاثة بشكل ثاني؟

### one-line

```
صدور دجاج مو مثلجة و حليب و لبن
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| صدور دجاج مو مثلجة → chicken breasts, fresh (not frozen) | assume | صدور دجاج مو مثلجة → chicken breasts, not frozen | assume |  |  | أخذتها صدور دجاج طازجة غير مثلجة |
| حليب → fresh milk | assume | حليب → fresh full-fat milk | assume |  | milk.fresh.full_fat | أخذته حليب طازج كامل الدسم |
| لبن → laban | assume | لبن → full-fat laban (buttermilk) | assume |  | laban.full_fat | أخذته لبن كامل الدسم |

**Dabr's reply**:

> الأرخص بين المتاجر اللي شيكت عليها هو **Othaim**: حليب **Nadec Fresh Milk Full Fat 1L** بـ **SAR 4.70** ولبن **Almarai Full Fat Fresh Laban 2L** بـ **SAR 8.25**، والمجموع **SAR 12.95**. ما في تقسيم بين المتاجر يطلع أرخص، فمتجر واحد يكفي.
> 
> نصيحة: لو تستهلك حليب أكثر، عند **LuLu** عبوة **Almarai Full Fat Fresh Milk 2.85L** بـ **SAR 8.90**، وهي أحسن قيمة بسعر اللتر (أرخص بـ 34%)، بس مجموعها أعلى من عبوة اللتر.
> 
> حطيت كم افتراض بسيط وهي معلّمة في القائمة، تقدر تغيرها بالضغط عليها.
> 
> ما لقيت: صدور دجاج مو مثلجة

### fruit-vague

```
كزبرة
جرجير
حليب
فاكهة
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| كزبرة → coriander, bunch | assume | كزبرة → fresh coriander | assume |  | produce.coriander | أخذتها كزبرة طازجة |
| جرجير → rocket (arugula), bunch | assume | جرجير → arugula (rocket) leaves | assume |  |  | أخذته جرجير طازج |
| حليب → fresh milk | assume | حليب → fresh full-fat milk | assume |  | milk.fresh.full_fat | أخذته حليب طازج كامل الدسم |
| فاكهة → fruit (which?) | ask | فاكهة → fruit (unspecified) | ask |  |  | أي فاكهة؟ [موز · تفاح · برتقال · عنب · مانجو] |

**Dabr's reply**:

> أرخص خيار بين المتاجر اللي شفتها هو **LuLu** بالتوصيل، والمجموع **SAR 15.70** للكزبرة والحليب (**SAR 5.70** للأغراض و**SAR 10.00** رسوم التوصيل). ما فيه تقسيم بين متجرين يطلع أرخص، والكزبرة ما لقيتها إلا عند LuLu.
> 
> لو تستهلك حليب كثير، **Almarai Full Fat Fresh Milk 2.85L** بـ **SAR 8.90** أحسن قيمة بالنسبة للتر، بفرق 34% عن العبوة الصغيرة.
> 
> افترضت كم شيء (كزبرة طازجة وحليب طازج كامل الدسم) وهي معلّمة في القائمة وتقدر تغيّرها. النتيجة الحين تغطي الباقي بس، وأحتاج أعرف أي فاكهة تبي: موز، تفاح، برتقال، عنب، ولا مانجو؟
> 
> ما لقيت: جرجير

### chicken-mix

```
صدور رويال ١٠
كرتون دجاج
٣ حبات دجاج مبرد
زبادي
حليب
لبنة
رانش

اجبان
فاكهة
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| صدور رويال ١٠ → chicken breasts | fairly_sure | صدور رويال ١٠ → Royal chicken breasts | fairly_sure | Royal |  | أخذتها صدور دجاج ماركة رويال، حوالي ١٠ قطع |
| ⚠️ كرتون دجاج → frozen whole chicken, carton | fairly_sure | كرتون دجاج → carton of chicken | ask |  |  | أي دجاج في الكرتون؟ [دجاج كامل مجمد · صدور · أوراك · أجنحة] |
| ٣ حبات دجاج مبرد → whole chicken, fresh chilled | assume | ٣ حبات دجاج مبرد → chilled whole chicken | assume |  | chicken.fresh.whole | أخذته دجاج كامل مبرد، ٣ حبات |
| زبادي → yoghurt | assume | زبادي → plain yoghurt | assume |  | yoghurt | أخذته زبادي سادة عادي |
| حليب → fresh milk | assume | حليب → fresh full-fat milk | assume |  | milk.fresh.full_fat | أخذته حليب طازج كامل الدسم |
| لبنة → labneh | assume | لبنة → labneh | assume |  |  | أخذتها لبنة عادية |
| ≈ رانش → ranch dressing | assume | رانش → ranch sauce | fairly_sure |  |  | أخذته صوص رانش |
| اجبان → cheese (which?) | ask | اجبان → cheese (type unspecified) | ask |  |  | أي نوع جبن؟ [شرائح · مثلثات · كيري · موزاريلا · شيدر] |
| فاكهة → fruit (which?) | ask | فاكهة → fruit (type unspecified) | ask |  |  | أي فاكهة؟ [موز · تفاح · برتقال · عنب · مانجو] |

**Dabr's reply**:

> أبشر، غطيت لك الدجاج المبرد والزبادي والحليب، وأفضل خيار **LuLu** بالتوصيل: **SAR 73.70** (فيها التوصيل **SAR 10.00**). جربت أقسمها على أكثر من محل وما طلع فيه أرخص، فمحل واحد يكفي. وإذا تبي حليب أكثر، حليب Almarai 2.85L بـ**SAR 8.90** في LuLu أفضل قيمة، يطلع أوفر 34% للوحدة.
> 
> حطيت كم افتراض وهي معلّمة في القائمة، اضغط عليها إذا تبي تغيّرها. وعشان أكمل باقي الأغراض: أي دجاج تبي في الكرتون (كامل مجمد، صدور، أوراك، أجنحة)؟ وأي نوع جبن؟ وأي فاكهة؟
> 
> ما لقيت: صدور رويال ١٠، لبنة، رانش.

### herbs-conditional

```
كزبرة
بصل اخضر
نعناع رمان
ليمون
صنوبر (لو سعره زين)
بلسم
```

| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |
|---|---|---|---|---|---|---|
| كزبرة → coriander, bunch | assume | كزبرة → fresh coriander | assume |  | produce.coriander | أخذتها كزبرة طازجة |
| بصل اخضر → green onion, bunch | assume | بصل اخضر → green onion | assume |  | produce.onion.green | أخذته بصل أخضر طازج |
| نعناع رمان → mint + pomegranate (two items) | fairly_sure | نعناع → fresh mint | fairly_sure |  | produce.mint | أخذتهم نعناع ورمان، كل واحد لحاله |
| ↳ نعناع رمان → mint + pomegranate (two items) | fairly_sure | رمان → pomegranate | fairly_sure |  | produce.pomegranate | أخذتهم نعناع ورمان، كل واحد لحاله |
| ليمون → lemons | assume | ليمون → lemon | assume |  | produce.lemon | أخذته ليمون طازج |
| صنوبر (لو سعره زين) → pine nuts | conditional | صنوبر (لو سعره زين) → pine nuts | conditional |  |  | أخذته صنوبر، وبس لو سعره زين |
| ≈ بلسم → hair conditioner | fairly_sure | بلسم → hair conditioner | assume |  |  | أخذته بلسم للشعر |

**Dabr's reply**:

> أرخص خيار بين المتاجر اللي شيكت عليها هو **Danube** من المحل بـ **SAR 16.69**، ويغطي بصل أخضر ونعناع ورمان وليمون. الكزبرة ما لقيتها عندهم.
> 
> الكزبرة لقيتها بس عند **LuLu** بـ **SAR 1.00**، لكن بالتوصيل عليها **SAR 10.00**، فيصير المجموع مع Danube **SAR 27.69**. رأيي ما تستاهل، خذ الكزبرة من أي بقالة قريبة منك وخلّ باقي الطلب من Danube.
> 
> ما لقيت: صنوبر، بلسم.
> 
> أخذت كم افتراض (مثل إني اعتبرت الكزبرة والبصل الأخضر طازجين والبلسم للشعر)، وهي معلّمة في القائمة وتقدر تغيّرها.

Legend: ❌ expected item missing · ➕ extra item · ⚠️ different handling · ≈ different but same group · ↳ second item of a two-item line · ✓ (heading) heading correctly not read as an item.