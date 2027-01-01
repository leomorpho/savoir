# Machine Learning

The Software subdeck for learning from data, language-model mechanisms, serving and production feedback. These 22 concepts teach enduring decisions rather than formula recall or product settings.

Every concept includes a diagram with one setting, two hands-on exercises and four text questions. Follow two cost curves to their crossing point, or watch a model update move a shared weight out of range for a skill it used to handle.

## 1 Learning from data

| Concept | The idea | Common mistake |
|---|---|---|
| [Choosing a learning objective](concepts/loss-is-a-choice/lesson.md) | The loss decides which mistakes learning tries hardest to fix. A useful training loss must also give a direction when a prediction is wrong. | The loss is just a convenient way to count mistakes. |
| [Training fit and new cases](concepts/training-is-not-generalization/lesson.md) | Judge a model on new cases. Training error shows what it fitted, not whether it learned a rule that travels. | A model that fits training perfectly must perform best on new data. |
| [Regularization changes the fit](concepts/regularization-pressure/lesson.md) | Regularization trades some training fit for a preference among possible rules. Too much can erase useful signal. | Regularization only speeds training and leaves the learned rule unchanged. |
| [Feature geometry matters](concepts/feature-space-distance/lesson.md) | An input's representation changes which cases look close and which patterns are easy to learn. More columns can make learning harder. | Extra input columns can only help because the model can ignore them. |
| [An untouched test is evidence](concepts/evaluation-selection/lesson.md) | Use validation to choose, and an untouched test to report. Repeated choices learn the validation set's luck. | The winning validation score is an unbiased report of the selected model. |
| [Only information available then](concepts/prediction-time-data/lesson.md) | Evaluate using only information available at the moment a prediction would be made. Split data to match the cases the deployed model will face. | A random train/test split prevents every kind of leakage. |
| [Rare positives and false alarms](concepts/rare-positive-alerts/lesson.md) | When the event is rare, a tiny fraction of the large negative class can produce more alerts than all the true positives. | A low false-positive rate means almost every alert is correct. |
| [Probabilities and decision costs](concepts/probabilities-are-not-decisions/lesson.md) | A probability estimates what may happen. The action depends on the cost of being wrong. | A calibrated probability always implies a decision threshold of one half. |

## 2 Models and language

| Concept | The idea | Common mistake |
|---|---|---|
| [How learning signals travel](concepts/gradient-paths/lesson.md) | A gradient gives a local direction, not a safe step size. Learning also depends on how that signal reaches each weight. | A correct downhill direction guarantees a useful weight update. |
| [Averaging cannot erase shared error](concepts/ensemble-shared-error/lesson.md) | Averaging helps when models make different errors. The error they share survives the vote. | Enough models make prediction error disappear. |
| [Tokens are pieces of text](concepts/tokens-are-pieces/lesson.md) | A language model reads tokens, which can be whole words, fragments or bytes. Visible characters and model steps are different units. | A language model sees the same words and letters that a human sees. |
| [Attention needs position](concepts/attention-needs-position/lesson.md) | Attention selects information by content. It needs position information to distinguish the same pieces in different orders. | Attention automatically knows word order because it reads the whole sentence. |
| [Next-token probability is not truth](concepts/next-token-not-truth/lesson.md) | A language model predicts plausible next tokens. That objective does not guarantee a true statement or the best whole answer. | The most likely continuation must be the most correct answer. |
| [Training scale and lifetime cost](concepts/model-scale-budget/lesson.md) | Choose model size, training data and serving cost together. The cheapest model to train for a quality target may be expensive to use repeatedly. | The largest affordable model is always the most economical choice. |
| [Fine-tuning can forget](concepts/tuning-can-forget/lesson.md) | Fine-tuning changes shared behavior. Protect and retest the abilities you want to keep, not only the new task. | Fine-tuning adds a skill without affecting existing behavior. |

## 3 Serving models

| Concept | The idea | Common mistake |
|---|---|---|
| [Serving can be limited by bytes](concepts/serving-byte-bottleneck/lesson.md) | A model can spend more time moving weights than doing arithmetic. Optimize the resource that limits the actual workload. | Fewer arithmetic operations always means faster inference. |
| [The growing generation cache](concepts/generation-cache-budget/lesson.md) | Weights are shared across requests, but each growing conversation needs its own generation cache. Long contexts leave room for fewer simultaneous requests. | Once the weights fit in memory, context length cannot limit concurrency. |
| [Scheduling prompt work and decoding](concepts/serving-scheduler-tradeoff/lesson.md) | Refill finished request slots and limit how much new-prompt work interrupts existing decodes. Throughput and response delay can pull in different directions. | A batch should wait for its longest request before admitting new work. |
| [Lower precision has costs](concepts/quantization-has-costs/lesson.md) | Lower precision saves bytes. Its speedup and accuracy depend on what is quantized and what still limits execution. | Quarter-sized weights guarantee four times the inference speed. |

## 4 Production learning

| Concept | The idea | Common mistake |
|---|---|---|
| [Offline evidence and live behavior](concepts/ml-release-evidence/lesson.md) | Offline results test recorded cases. A release also needs evidence about live behavior, important slices and the systems that consume the predictions. | A better offline score is enough to release a model everywhere. |
| [Drift is a signal, not a verdict](concepts/ml-drift-is-a-signal/lesson.md) | Monitor inputs and predictions before labels arrive, but use outcomes to establish accuracy. Drift can exist without obvious input changes. | Unchanged input distributions prove production accuracy has not changed. |
| [Learning from your own decisions](concepts/learning-feedback-loop/lesson.md) | A deployed model changes which outcomes are observed. Retraining on those outcomes can reinforce its earlier choices. | New production data are an unbiased sample just because they are recent. |
