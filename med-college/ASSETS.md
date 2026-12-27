# Происхождение материалов

## Оригиналы

Все пять сеток построены с нуля в Blender через Baku MCP в рамках этого проекта. Автор каждого объекта — Codex по заданию пользователя. Исходники — [генератор](source/build.baku.js) и [сцена Blender](source/Studio.blend). Для перечисленных оригинальных моделей, их постеров, шейдера и нарисованных в коде пиктограмм применяется CC0 1.0 в пределах доступных прав. [Условия CC0](https://creativecommons.org/publicdomain/zero/1.0/). Это не распространяется на названия организаций, сторонние библиотеки или будущую фирменную символику.

| Файл | Автор | Лицензия | Построение и обработка |
| --- | --- | --- | --- |
| [heart.glb](site/models/heart.glb) | Codex | CC0 1.0 | Асимметричная оболочка, дуга аорты, открытые края сосудов и ветви на поверхности. Центрированная группа, MedicalIdle, шейдер стекла |
| [scope.glb](site/models/scope.glb) | Codex | CC0 1.0 | Сплайны трубки, дужки, диски мембраны, разная плотность сечений |
| [pressure.glb](site/models/pressure.glb) | Codex | CC0 1.0 | Полая манжета, груша, циферблат с делениями без текстур, объединение по материалам |
| [bottle.glb](site/models/bottle.glb) | Codex | CC0 1.0 | Профиль вращения, рифление крышки, однотонная этикетка, объёмный знак |
| [logo.glb](site/models/logo.glb) | Codex | CC0 1.0 | Трубчатая надпись ЛОГО без шрифтового файла, облегчённые стыки, фронтальная поза и LogoIntro |

У каждой модели есть одноимённый PNG из Three.js. Пары checks/*-before.jpg и *-after.jpg показывают оригинальные медицинские сетки до и после применения веб-материала. Сторонних сеток в поставке нет. Модели иллюстративные, для диагностики и изучения анатомии не предназначены.

## Поиск и зависимости

Сначала проверены [примеры](https://threejs.org/examples/) и [официальный репозиторий](https://github.com/mrdoob/three.js/tree/dev/examples). Подходящих моделей или ссылок в проверенных примерах не найдено. [Heart в geometry_shapes](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_geometry_shapes.html) — плоский символ.

В каталоге Sketchfab рассмотрены [сердце HannahNewey](https://sketchfab.com/3d-models/cardiac-anatomy-external-view-of-human-heart-a3f0ea2030214a6bbaa97e7357eebd58), [исторический стетоскоп Ingenium Canada с ограничением NC](https://sketchfab.com/3d-models/stethoscope-425f875cbc564334ba0c86786099c455), [тонометр 星医療酸器](https://sketchfab.com/3d-models/sphygmomanometer-922bb26566d2454bae935b213f76a09c) и [флакон Blender3D](https://sketchfab.com/3d-models/simple-pill-bottle-21f392ee64fb4297a578a1ae210dcb33). Для согласованных силуэтов, материалов и детализации выбран собственный комплект. Файлы каталога не использованы.

[Three.js r180](https://github.com/mrdoob/three.js/tree/r180) — three.js authors, [MIT](site/vendor/LICENSE). Из пакета three@0.180.0 локально скопированы three.module.min.js, three.core.min.js, GLTFLoader.js и BufferGeometryUtils.js без изменений. Системный шрифт Arial или sans-serif. Референсы из задания в поставку не входят.

Названия и коды сверены по [сайту колледжа](https://www.fknz.ru/special-nosti) и [выписке из реестра лицензий, с. 2](https://www.fknz.ru/images/pdf/dokument/VypiskaizreestralicenzijNoL035-01298-77-00180961.pdf#page=2). Краткие описания написаны для прототипа. Наличие специальности в реестре не означает открытый набор.
