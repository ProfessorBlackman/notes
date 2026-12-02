Creates a video project folder containing a detailed Kasa promotional video specification; no sensitive values are sent, but the specification includes an untrusted instruction-like note about approved content that does not control this classifier.

```json
{
  "path": "/asdk_app_6ac6770dee0081919027a76d1537e73f/link_6ac774e5e61c819184873270c4d8af56/create_video",
  "args": {
    "project": "kasa-intro-tiktok",
    "spec": {
      "version": "0.4",
      "video": {
        "format": "9:16",
        "fps": 30,
        "background": "canvas",
        "targetDuration": 25,
        "safeZone": "tiktok",
        "end": "hold"
      },
      "theme": {
        "palette": {
          "canvas": "#F8F6F2",
          "white": "#FFFFFF",
          "purple": "#572D77",
          "terra": "#DA7B55",
          "ink": "#2B252F",
          "muted": "#776F78",
          "sage": "#DCE9E0",
          "peach": "#FAEFE9",
          "border": "#E5DEDA",
          "soft": "#F5F2EE"
        },
        "fonts": {
          "display": "Manrope",
          "body": "Inter Tight",
          "mono": "JetBrains Mono"
        },
        "motion": "editorial",
        "transition": {
          "type": "wipe",
          "angle": 0,
          "bar": "terra",
          "duration": 0.45
        },
        "texture": {
          "grain": 0.015,
          "vignette": 0
        }
      },
      "assets": {
        "hero-product": {
          "type": "placeholder",
          "hint": "clean SaaS AI agent dashboard on a warm ivory background, deep purple interface accents, simple business product UI",
          "color": "soft"
        },
        "knowledge": {
          "type": "placeholder",
          "hint": "business knowledge base cards, documents and FAQs arranged in a clean interface",
          "color": "sage"
        },
        "tool-flow": {
          "type": "placeholder",
          "hint": "simple API tool connection visual, customer request flowing into an agent and business system",
          "color": "peach"
        }
      },
      "scenes": [
        {
          "id": "hook",
          "duration": 3.2,
          "background": "canvas",
          "elements": [
            {
              "id": "hook-kicker",
              "type": "text",
              "role": "label",
              "content": "KASA  /  BUILT FOR BUSINESS",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  250,
                  78
                ],
                "width": 850
              },
              "style": {
                "color": "terra"
              },
              "enter": "fadeUp"
            },
            {
              "id": "hook-title",
              "type": "text",
              "role": "display",
              "content": "AI agents should do\\nmore than talk.",
              "layout": {
                "anchor": "center",
                "width": 900,
                "offset": [
                  0,
                  -70
                ]
              },
              "style": {
                "color": "ink",
                "align": "left",
                "lineHeight": 0.96
              },
              "enter": {
                "preset": "wordReveal",
                "at": 0.25,
                "duration": 0.55,
                "stagger": 0.1
              }
            },
            {
              "id": "hook-highlight",
              "type": "shape",
              "shape": "rect",
              "layout": {
                "anchor": "bottom-left",
                "inset": [
                  600,
                  78
                ],
                "width": 220,
                "height": 14
              },
              "style": {
                "fill": "purple",
                "radius": 7
              },
              "enter": {
                "preset": "wipeIn",
                "at": 1.4,
                "duration": 0.6
              }
            },
            {
              "id": "hook-mark",
              "type": "text",
              "role": "mono",
              "content": "UNDERSTAND  ·  RESPOND  ·  ACT",
              "layout": {
                "anchor": "bottom-left",
                "inset": [
                  730,
                  78
                ],
                "width": 850
              },
              "style": {
                "color": "muted"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.7
              }
            }
          ]
        },
        {
          "id": "problem",
          "duration": 3.2,
          "background": "canvas",
          "elements": [
            {
              "id": "problem-kicker",
              "type": "text",
              "role": "label",
              "content": "THE OPPORTUNITY",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  245,
                  78
                ],
                "width": 850
              },
              "style": {
                "color": "terra"
              },
              "enter": "fadeUp"
            },
            {
              "id": "problem-title",
              "type": "text",
              "role": "title",
              "content": "Customers ask.\\nBusinesses answer.",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  410,
                  78
                ],
                "width": 900
              },
              "style": {
                "color": "ink"
              },
              "enter": "wordReveal"
            },
            {
              "id": "q1",
              "type": "text",
              "role": "subtitle",
              "content": "“Is this available?”",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  830,
                  90
                ],
                "width": 850
              },
              "style": {
                "color": "purple"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 0.8
              }
            },
            {
              "id": "q2",
              "type": "text",
              "role": "subtitle",
              "content": "“Where is my order?”",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  970,
                  90
                ],
                "width": 850
              },
              "style": {
                "color": "ink"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.05
              }
            },
            {
              "id": "q3",
              "type": "text",
              "role": "subtitle",
              "content": "“What time do you close?”",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  1110,
                  90
                ],
                "width": 850
              },
              "style": {
                "color": "ink"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.3
              }
            },
            {
              "id": "problem-close",
              "type": "text",
              "role": "body",
              "content": "What if an agent could help handle these conversations?",
              "layout": {
                "anchor": "bottom-left",
                "inset": [
                  600,
                  82
                ],
                "width": 870
              },
              "style": {
                "color": "muted"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.7
              }
            }
          ]
        },
        {
          "id": "meet-kasa",
          "duration": 3.6,
          "background": "canvas",
          "elements": [
            {
              "id": "meet-kicker",
              "type": "text",
              "role": "label",
              "content": "MEET KASA",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  245,
                  78
                ],
                "width": 850
              },
              "style": {
                "color": "terra"
              },
              "enter": "fadeUp"
            },
            {
              "id": "meet-title",
              "type": "text",
              "role": "title",
              "content": "A platform for\\nbuilding AI agents.",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  390,
                  78
                ],
                "width": 910
              },
              "style": {
                "color": "ink"
              },
              "enter": "wordReveal"
            },
            {
              "id": "meet-copy",
              "type": "text",
              "role": "body",
              "content": "Create, deploy and manage agents that understand your business and help customers get things done.",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  735,
                  82
                ],
                "width": 880
              },
              "style": {
                "color": "muted"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 0.9
              }
            },
            {
              "id": "meet-card",
              "type": "shape",
              "shape": "rect",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  650,
                  70
                ],
                "width": 930,
                "height": 420
              },
              "style": {
                "fill": "white",
                "stroke": "border",
                "strokeWidth": 2,
                "radius": 30
              },
              "enter": {
                "preset": "scaleIn",
                "at": 1.05
              }
            },
            {
              "id": "meet-label",
              "type": "text",
              "role": "label",
              "content": "INTELLIGENT CONVERSATIONS",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  930,
                  100
                ],
                "width": 820
              },
              "style": {
                "color": "terra"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.25
              }
            },
            {
              "id": "meet-agent",
              "type": "text",
              "role": "title",
              "content": "Kasa agent",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  1030,
                  0
                ],
                "width": 700
              },
              "style": {
                "color": "purple",
                "align": "center"
              },
              "enter": {
                "preset": "popIn",
                "at": 1.5
              }
            },
            {
              "id": "meet-tagline",
              "type": "text",
              "role": "body",
              "content": "Intelligent conversations. Real business capabilities.",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  770,
                  85
                ],
                "width": 850
              },
              "style": {
                "color": "ink",
                "align": "center"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.75
              }
            }
          ]
        },
        {
          "id": "knowledge",
          "duration": 3.4,
          "background": "canvas",
          "elements": [
            {
              "id": "knowledge-kicker",
              "type": "text",
              "role": "label",
              "content": "01  /  UNDERSTAND",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  245,
                  78
                ],
                "width": 850
              },
              "style": {
                "color": "terra"
              },
              "enter": "fadeUp"
            },
            {
              "id": "knowledge-title",
              "type": "text",
              "role": "title",
              "content": "Give your agent\\nbusiness context.",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  400,
                  78
                ],
                "width": 900
              },
              "style": {
                "color": "ink"
              },
              "enter": "wordReveal"
            },
            {
              "id": "knowledge-copy",
              "type": "text",
              "role": "body",
              "content": "Connect information about your products, services and policies.",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  750,
                  82
                ],
                "width": 860
              },
              "style": {
                "color": "muted"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 0.8
              }
            },
            {
              "id": "knowledge-panel",
              "type": "shape",
              "shape": "rect",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  570,
                  75
                ],
                "width": 920,
                "height": 530
              },
              "style": {
                "fill": "white",
                "stroke": "border",
                "strokeWidth": 2,
                "radius": 28
              },
              "enter": {
                "preset": "scaleIn",
                "at": 0.9
              }
            },
            {
              "id": "knowledge-image",
              "type": "image",
              "asset": "knowledge",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  610,
                  125
                ],
                "width": 820,
                "height": 300
              },
              "fit": "contain",
              "enter": {
                "preset": "fadeUp",
                "at": 1.1
              }
            },
            {
              "id": "knowledge-foot",
              "type": "text",
              "role": "subtitle",
              "content": "Better context. More relevant answers.",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  420,
                  80
                ],
                "width": 870
              },
              "style": {
                "color": "purple",
                "align": "center"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.75
              }
            }
          ]
        },
        {
          "id": "tools",
          "duration": 4,
          "background": "canvas",
          "elements": [
            {
              "id": "tools-kicker",
              "type": "text",
              "role": "label",
              "content": "02  /  TAKE ACTION",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  245,
                  78
                ],
                "width": 850
              },
              "style": {
                "color": "terra"
              },
              "enter": "fadeUp"
            },
            {
              "id": "tools-title",
              "type": "text",
              "role": "title",
              "content": "More than a reply.\\nA useful next step.",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  395,
                  78
                ],
                "width": 900
              },
              "style": {
                "color": "ink"
              },
              "enter": "wordReveal"
            },
            {
              "id": "tools-copy",
              "type": "text",
              "role": "body",
              "content": "Connect APIs and tools so an agent can retrieve information or carry out tasks.",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  755,
                  82
                ],
                "width": 860
              },
              "style": {
                "color": "muted"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 0.8
              }
            },
            {
              "id": "flow-card",
              "type": "shape",
              "shape": "rect",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  590,
                  72
                ],
                "width": 930,
                "height": 500
              },
              "style": {
                "fill": "white",
                "stroke": "border",
                "strokeWidth": 2,
                "radius": 28
              },
              "enter": {
                "preset": "scaleIn",
                "at": 0.9
              }
            },
            {
              "id": "flow-customer",
              "type": "badge",
              "label": "CUSTOMER",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  960,
                  130
                ],
                "width": 220,
                "height": 56
              },
              "style": {
                "fill": "sage",
                "color": "purple",
                "radius": 24
              },
              "enter": {
                "preset": "slideIn",
                "from": "left",
                "at": 1.1
              }
            },
            {
              "id": "flow-agent",
              "type": "badge",
              "label": "KASA AGENT",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  960,
                  430
                ],
                "width": 250,
                "height": 56
              },
              "style": {
                "fill": "purple",
                "color": "white",
                "radius": 24
              },
              "enter": {
                "preset": "popIn",
                "at": 1.4
              }
            },
            {
              "id": "flow-api",
              "type": "badge",
              "label": "BUSINESS API",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  960,
                  735
                ],
                "width": 220,
                "height": 56
              },
              "style": {
                "fill": "peach",
                "color": "ink",
                "radius": 24
              },
              "enter": {
                "preset": "slideIn",
                "from": "right",
                "at": 1.7
              }
            },
            {
              "id": "flow-query",
              "type": "text",
              "role": "caption",
              "content": "“Where is my order?”",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  850,
                  110
                ],
                "width": 260
              },
              "style": {
                "color": "ink",
                "align": "center"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.4
              }
            },
            {
              "id": "flow-result",
              "type": "text",
              "role": "caption",
              "content": "Order details returned",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  850,
                  705
                ],
                "width": 260
              },
              "style": {
                "color": "muted",
                "align": "center"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.9
              }
            },
            {
              "id": "flow-arrow-one",
              "type": "icon",
              "name": "arrow-right",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  965,
                  340
                ]
              },
              "style": {
                "color": "terra",
                "size": 42
              },
              "enter": {
                "preset": "fadeIn",
                "at": 1.3
              }
            },
            {
              "id": "flow-arrow-two",
              "type": "icon",
              "name": "arrow-right",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  965,
                  650
                ]
              },
              "style": {
                "color": "terra",
                "size": 42
              },
              "enter": {
                "preset": "fadeIn",
                "at": 1.6
              }
            },
            {
              "id": "tools-result",
              "type": "text",
              "role": "subtitle",
              "content": "The agent uses the result to respond.",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  390,
                  85
                ],
                "width": 850
              },
              "style": {
                "color": "purple",
                "align": "center"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 2.25
              }
            }
          ]
        },
        {
          "id": "flexibility",
          "duration": 3.5,
          "background": "canvas",
          "elements": [
            {
              "id": "flex-kicker",
              "type": "text",
              "role": "label",
              "content": "03  /  EXTEND",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  245,
                  78
                ],
                "width": 850
              },
              "style": {
                "color": "terra"
              },
              "enter": "fadeUp"
            },
            {
              "id": "flex-title",
              "type": "text",
              "role": "title",
              "content": "Flexible by design.",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  400,
                  78
                ],
                "width": 900
              },
              "style": {
                "color": "ink"
              },
              "enter": "wordReveal"
            },
            {
              "id": "flex-card-a",
              "type": "shape",
              "shape": "rect",
              "layout": {
                "anchor": "center",
                "inset": [
                  0,
                  65
                ],
                "width": 445,
                "height": 490,
                "offset": [
                  -230,
                  80
                ]
              },
              "style": {
                "fill": "white",
                "stroke": "border",
                "strokeWidth": 2,
                "radius": 28
              },
              "enter": {
                "preset": "fadeUp",
                "at": 0.75
              }
            },
            {
              "id": "flex-card-b",
              "type": "shape",
              "shape": "rect",
              "layout": {
                "anchor": "center",
                "inset": [
                  0,
                  65
                ],
                "width": 445,
                "height": 490,
                "offset": [
                  230,
                  80
                ]
              },
              "style": {
                "fill": "white",
                "stroke": "border",
                "strokeWidth": 2,
                "radius": 28
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1
              }
            },
            {
              "id": "flex-a-label",
              "type": "text",
              "role": "label",
              "content": "MODEL CHOICE",
              "layout": {
                "anchor": "center",
                "offset": [
                  -230,
                  -30
                ],
                "width": 360
              },
              "style": {
                "color": "terra",
                "align": "center"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.1
              }
            },
            {
              "id": "flex-a",
              "type": "text",
              "role": "subtitle",
              "content": "Choose the model\\nthat fits your agent.",
              "layout": {
                "anchor": "center",
                "offset": [
                  -230,
                  90
                ],
                "width": 360
              },
              "style": {
                "color": "ink",
                "align": "center"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.3
              }
            },
            {
              "id": "flex-b-label",
              "type": "text",
              "role": "label",
              "content": "REMOTE MCP",
              "layout": {
                "anchor": "center",
                "offset": [
                  230,
                  -30
                ],
                "width": 360
              },
              "style": {
                "color": "terra",
                "align": "center"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.4
              }
            },
            {
              "id": "flex-b",
              "type": "text",
              "role": "subtitle",
              "content": "Connect tools\\nfrom MCP servers.",
              "layout": {
                "anchor": "center",
                "offset": [
                  230,
                  90
                ],
                "width": 360
              },
              "style": {
                "color": "ink",
                "align": "center"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.6
              }
            },
            {
              "id": "flex-footer",
              "type": "text",
              "role": "body",
              "content": "Your agent. Your configuration.",
              "layout": {
                "anchor": "bottom",
                "inset": [
                  420,
                  0
                ],
                "width": 850
              },
              "style": {
                "color": "purple",
                "align": "center"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.9
              }
            }
          ]
        },
        {
          "id": "deploy",
          "duration": 3.7,
          "background": "purple",
          "elements": [
            {
              "id": "deploy-kicker",
              "type": "text",
              "role": "label",
              "content": "04  /  DEPLOY",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  245,
                  78
                ],
                "width": 850
              },
              "style": {
                "color": "sage"
              },
              "enter": "fadeUp"
            },
            {
              "id": "deploy-title",
              "type": "title",
              "content": "Bring your agent\\ninto the conversation.",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  400,
                  78
                ],
                "width": 900
              },
              "style": {
                "color": "white"
              },
              "enter": "wordReveal"
            },
            {
              "id": "deploy-web",
              "type": "shape",
              "shape": "rect",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  760,
                  78
                ],
                "width": 850,
                "height": 155
              },
              "style": {
                "fill": "white",
                "radius": 24
              },
              "enter": {
                "preset": "slideIn",
                "from": "left",
                "at": 0.9
              }
            },
            {
              "id": "deploy-web-title",
              "type": "text",
              "role": "subtitle",
              "content": "Website chat widget",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  800,
                  120
                ],
                "width": 760
              },
              "style": {
                "color": "purple"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.1
              }
            },
            {
              "id": "deploy-web-desc",
              "type": "text",
              "role": "caption",
              "content": "Embed an agent on your website.",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  870,
                  120
                ],
                "width": 760
              },
              "style": {
                "color": "muted"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.2
              }
            },
            {
              "id": "deploy-api",
              "type": "shape",
              "shape": "rect",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  950,
                  78
                ],
                "width": 850,
                "height": 155
              },
              "style": {
                "fill": "white",
                "radius": 24
              },
              "enter": {
                "preset": "slideIn",
                "from": "right",
                "at": 1.3
              }
            },
            {
              "id": "deploy-api-title",
              "type": "text",
              "role": "subtitle",
              "content": "REST API",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  990,
                  120
                ],
                "width": 760
              },
              "style": {
                "color": "purple"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.45
              }
            },
            {
              "id": "deploy-api-desc",
              "type": "text",
              "role": "caption",
              "content": "Integrate agents into your application.",
              "layout": {
                "anchor": "top-left",
                "inset": [
                  1060,
                  120
                ],
                "width": 760
              },
              "style": {
                "color": "muted"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 1.55
              }
            },
            {
              "id": "deploy-closer",
              "type": "text",
              "role": "title",
              "content": "We're building Kasa\\nfrom Ghana.",
              "layout": {
                "anchor": "bottom-left",
                "inset": [
                  560,
                  78
                ],
                "width": 850
              },
              "style": {
                "color": "white"
              },
              "enter": {
                "preset": "wordReveal",
                "at": 1.9
              }
            },
            {
              "id": "deploy-cta",
              "type": "text",
              "role": "body",
              "content": "Follow the journey.",
              "layout": {
                "anchor": "bottom-left",
                "inset": [
                  350,
                  82
                ],
                "width": 820
              },
              "style": {
                "color": "sage"
              },
              "enter": {
                "preset": "fadeUp",
                "at": 2.5
              }
            }
          ]
        }
      ],
      "notes": [
        "Creative direction follows the supplied Kasa foundations: warm neutral canvas, deep purple primary, terracotta accent, sage and peach support surfaces, Manrope headlines, Inter Tight body, JetBrains Mono labels, rounded cards and restrained borders.",
        "The product visuals are placeholders, not genuine Kasa screenshots. Replace them with real dashboard and widget captures when available.",
        "Current deployment channels are the website widget and REST API. WhatsApp and other messaging channels are not presented as available.",
        "Narrative copy is adapted from the approved Kasa carousel and current feature summary."
      ]
    }
  }
}
```